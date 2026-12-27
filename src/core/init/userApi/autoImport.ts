import { fetchData } from './request'
import { getUserApiList, getUserApiScript } from '@/utils/data'
import { importUserApi, setUserApi, updateUserApiScript } from '@/core/userApi'
import { updateSetting } from '@/core/common'
import settingState from '@/store/setting/state'

export const DEFAULT_SOURCE_URL = 'https://c.wwwweb.top/script/lxmusic'

const getToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * 秋雨音乐车机版：每天第一次启动时根据设置中的默认音乐源地址自动在线更新并启用音源。
 * 检测日期写入 common.apiSourceLastCheck，同一天内重复启动直接跳过。
 */
export const ensureDefaultSource = async(setting: LX.AppSetting): Promise<void> => {
  const today = getToday()
  if (setting['common.apiSourceLastCheck'] === today) return
  updateSetting({ 'common.apiSourceLastCheck': today })
  const url = setting['common.apiSourceUrl'] || DEFAULT_SOURCE_URL
  try {
    const { request } = fetchData(url, {
      timeout: 12000,
      headers: { Accept: 'application/javascript, text/plain, */*' },
    })
    const resp = await request
    const script = resp.body
    if (!resp.ok || typeof script !== 'string' || !/^\/\*/.test(script.trimStart())) {
      throw new Error(`invalid script response (${resp.statusCode})`)
    }
    if (script.length > 9_000_000) throw new Error('script too large')

    const list = await getUserApiList()
    let target = list.find(api => api.url === url)
    let updated = false
    if (target) {
      const current = await getUserApiScript(target.id)
      if (current !== script) {
        await updateUserApiScript(target.id, script, url)
        updated = true
      }
    } else {
      await importUserApi(script, url)
      target = (await getUserApiList()).find(api => api.url === url)
    }
    if (!target) return

    const prevApiSource = settingState.setting['common.apiSource']
    if (prevApiSource !== target.id) {
      updateSetting({ 'common.apiSource': target.id })
    } else if (updated) {
      void setUserApi(target.id)
    }
    console.log('[秋雨音乐] 默认音乐源已就绪:', target.name, url)
  } catch (err) {
    console.warn('[秋雨音乐] 默认音乐源自动更新失败:', url, err)
  }
}
