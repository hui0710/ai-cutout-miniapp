/**
 * API 调用封装
 * 百度AI开放平台 - 人像分割API
 */

import { getAccessToken, setAccessToken } from '@/utils/storage'

/** 百度 AI 配置（上线前替换为真实值，或从服务端获取） */
const BAIDU_CONFIG = {
  API_KEY: 'YOUR_API_KEY',
  SECRET_KEY: 'YOUR_SECRET_KEY',
  TOKEN_URL: 'https://aip.baidubce.com/oauth/2.0/token',
  SEG_URL: 'https://aip.baidubce.com/rest/2.0/image-classify/v1/body_seg'
}

interface TokenResponse {
  access_token: string
  expires_in: number
  error?: string
  error_description?: string
}

interface SegResponse {
  foreground?: string
  error_code?: number
  error_msg?: string
}

/**
 * 获取百度 AI access_token
 * 优先使用缓存，过期后重新获取
 */
export async function fetchAccessToken(): Promise<string> {
  const cached = getAccessToken()
  if (cached) {
    return cached.token
  }

  const url = `${BAIDU_CONFIG.TOKEN_URL}?grant_type=client_credentials&client_id=${BAIDU_CONFIG.API_KEY}&client_secret=${BAIDU_CONFIG.SECRET_KEY}`

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: 'POST',
      success: (res) => {
        const data = res.data as TokenResponse
        if (data.error) {
          reject(new Error(`获取token失败: ${data.error_description || data.error}`))
          return
        }
        setAccessToken(data.access_token, data.expires_in)
        resolve(data.access_token)
      },
      fail: (err) => {
        reject(new Error(`网络请求失败: ${err.errMsg}`))
      }
    })
  })
}

/**
 * 调用百度AI人像分割接口
 * @param imageBase64 图片 Base64（不含前缀）
 * @returns 前景图 Base64
 */
export async function segmentBody(imageBase64: string): Promise<string> {
  const token = await fetchAccessToken()
  const url = `${BAIDU_CONFIG.SEG_URL}?access_token=${token}`

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method: 'POST',
      header: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: {
        image: imageBase64
      },
      timeout: 30000,
      success: (res) => {
        const data = res.data as SegResponse
        if (data.error_code) {
          reject(new Error(`抠图失败(${data.error_code}): ${data.error_msg}`))
          return
        }
        if (!data.foreground) {
          reject(new Error('接口未返回前景图数据'))
          return
        }
        resolve(data.foreground)
      },
      fail: (err) => {
        reject(new Error(`网络请求失败: ${err.errMsg}`))
      }
    })
  })
}
