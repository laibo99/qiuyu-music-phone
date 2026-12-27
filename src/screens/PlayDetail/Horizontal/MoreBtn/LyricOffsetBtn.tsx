import { memo } from 'react'
import { Alert, Text, TouchableOpacity } from 'react-native'
import { createStyle } from '@/utils/tools'
import { useTheme } from '@/store/theme/hook'
import { useSettingValue } from '@/store/setting/hook'
import { updateSetting } from '@/core/common'
import { BTN_WIDTH } from './Btn'

const STEPS = [-500, -200, 0, 200, 500]

export default memo(() => {
  const theme = useTheme()
  const offset = useSettingValue('player.lyricOffset')

  const showMenu = () => {
    const label = (step: number) => {
      if (step === 0) return '重置同步'
      return step < 0 ? `歌词提前 ${Math.abs(step) / 1000}s` : `歌词延后 ${step / 1000}s`
    }
    Alert.alert(
      `歌词同步偏移（当前：${offset > 0 ? '+' : ''}${offset}ms）`,
      '若歌词比歌声慢，选「歌词提前」；若歌词比歌声快，选「歌词延后」。',
      [
        ...STEPS.map(step => ({
          text: label(step),
          onPress: () => updateSetting({ 'player.lyricOffset': step }),
        })),
        { text: '取消', style: 'cancel' as const },
      ],
    )
  }

  return (
    <TouchableOpacity style={styles.btn} activeOpacity={0.5} onPress={showMenu}>
      <Text style={{ ...styles.text, color: offset ? theme['c-primary-font-active'] : theme['c-font-label'] }}>词±</Text>
    </TouchableOpacity>
  )
})

const styles = createStyle({
  btn: {
    width: BTN_WIDTH,
    height: BTN_WIDTH,
    marginBottom: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 12,
    fontWeight: 'bold',
  },
})
