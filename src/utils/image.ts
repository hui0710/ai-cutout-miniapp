/**
 * 图片处理工具
 * 提供图片选择、压缩、Base64转换、合成等功能
 */

/** 背景预设类型 */
export interface BgPreset {
  label: string
  color: string
}

/** 预设背景色列表 */
export const BG_PRESETS: BgPreset[] = [
  { label: '透明', color: 'transparent' },
  { label: '白色', color: '#FFFFFF' },
  { label: '红色', color: '#FF4444' },
  { label: '蓝色', color: '#438EDB' }
]

/**
 * 选择图片（相册或拍照）
 * @returns 选中的图片临时路径
 */
export function chooseImage(): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        if (res.tempFilePaths && res.tempFilePaths.length > 0) {
          resolve(res.tempFilePaths[0])
        } else {
          reject(new Error('未选择图片'))
        }
      },
      fail: (err) => {
        reject(err)
      }
    })
  })
}

/**
 * 将本地图片文件转为 Base64
 * @param filePath 本地临时路径
 * @returns Base64 字符串（不含 data:image 前缀）
 */
export function imageToBase64(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // #ifdef MP-WEIXIN
    const fs = uni.getFileSystemManager()
    fs.readFile({
      filePath,
      encoding: 'base64',
      success: (res) => {
        resolve(res.data as string)
      },
      fail: (err) => {
        reject(err)
      }
    })
    // #endif
    // #ifdef H5
    const xhr = new XMLHttpRequest()
    xhr.open('GET', filePath, true)
    xhr.responseType = 'blob'
    xhr.onload = () => {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1]
        resolve(base64)
      }
      reader.readAsDataURL(xhr.response)
    }
    xhr.onerror = () => reject(new Error('H5读取图片失败'))
    xhr.send()
    // #endif
  })
}

/**
 * 将 Base64 字符串写入为临时文件
 * @param base64 Base64 字符串（不含前缀）
 * @returns 临时文件路径
 */
export function base64ToTempFile(base64: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // #ifdef MP-WEIXIN
    const fs = uni.getFileSystemManager()
    const filePath = `${uni.env.USER_DATA_PATH}/cutout_result_${Date.now()}.png`
    fs.writeFile({
      filePath,
      data: base64,
      encoding: 'base64',
      success: () => resolve(filePath),
      fail: (err) => reject(err)
    })
    // #endif
    // #ifdef H5
    const byteChars = atob(base64)
    const byteNumbers = new Array(byteChars.length)
    for (let i = 0; i < byteChars.length; i++) {
      byteNumbers[i] = byteChars.charCodeAt(i)
    }
    const byteArray = new Uint8Array(byteNumbers)
    const blob = new Blob([byteArray], { type: 'image/png' })
    const url = URL.createObjectURL(blob)
    resolve(url)
    // #endif
  })
}

/**
 * 合成前景图与背景色，输出最终图片临时路径
 * 使用 Canvas 绘制
 * @param fgBase64 前景图 Base64（抠图结果）
 * @param bgColor 背景色
 * @param width 输出宽度（默认 800）
 * @param height 输出高度（默认 800）
 * @returns 合成后的临时文件路径
 */
export function compositeImage(
  fgBase64: string,
  bgColor: string,
  width: number = 800,
  height: number = 800
): Promise<string> {
  return new Promise((resolve, reject) => {
    const query = uni.createSelectorQuery()
    const canvasId = 'composite-canvas'

    query.select(`#${canvasId}`)
      .fields({ node: true, size: true })
      .exec((res: any) => {
        if (!res || !res[0] || !res[0].node) {
          reject(new Error('Canvas 节点获取失败'))
          return
        }
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')
        canvas.width = width
        canvas.height = height

        // 绘制背景
        if (bgColor !== 'transparent') {
          ctx.fillStyle = bgColor
          ctx.fillRect(0, 0, width, height)
        }

        // 绘制前景图
        const img = canvas.createImage()
        img.onload = () => {
          ctx.drawImage(img, 0, 0, width, height)
          uni.canvasToTempFilePath({
            canvas,
            canvasId,
            success: (tempRes) => resolve(tempRes.tempFilePath),
            fail: (err) => reject(err)
          })
        }
        img.onerror = () => reject(new Error('前景图加载失败'))
        img.src = `data:image/png;base64,${fgBase64}`
      })
  })
}

/**
 * 保存图片到相册
 * @param filePath 图片临时路径
 */
export function saveToAlbum(filePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    uni.saveImageToPhotosAlbum({
      filePath,
      success: () => resolve(),
      fail: (err) => {
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          uni.showModal({
            title: '提示',
            content: '需要您授权保存图片到相册',
            confirmText: '去设置',
            success: (modalRes) => {
              if (modalRes.confirm) {
                uni.openSetting({})
              }
            }
          })
        }
        reject(err)
      }
    })
  })
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return `cutout_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
