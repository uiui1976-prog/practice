// 마우스 휠로 쪽 넘기기 (Ctrl+휠 확대, Shift+휠 가로 이동은 건드리지 않음)
// el       : 스크롤되는 보기 영역
// getState : () => ({ page, pages })
// goTo     : (쪽번호) => void
// 반환값   : 해제 함수
export function attachWheelPaging(el, getState, goTo) {
  const QUIET = 200 // 이만큼 휠이 멈추면 새 동작으로 봄 (ms)
  const REPEAT = 500 // 계속 굴릴 때 다음 쪽까지의 최소 간격 (ms)
  const NEED = 50 // 넘김에 필요한 휠 이동량 (px)
  let last = -Infinity
  let turned = -Infinity
  let sum = 0
  let mode = null // 'scroll' | 'turned' | null

  const onWheel = (e) => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? el.clientHeight : 1)
    if (!dy) return

    if (e.timeStamp - last > QUIET) {
      mode = null
      sum = 0
    }
    last = e.timeStamp

    // 쪽 안에 더 볼 내용이 있으면 평소처럼 스크롤
    const room = dy > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop
    if (room > 1 && mode !== 'turned') {
      mode = 'scroll'
      sum = 0
      return
    }
    e.preventDefault()
    // 스크롤하다 끝에 닿은 그 동작으로는 바로 넘기지 않음
    if (mode === 'scroll') return
    // 터치패드 관성으로 여러 쪽이 넘어가지 않게 막음
    if (mode === 'turned') {
      if (e.timeStamp - turned < REPEAT || Math.abs(dy) < 80) return
      mode = null
    }

    if (Math.sign(dy) !== Math.sign(sum)) sum = 0
    sum += dy
    if (Math.abs(sum) < NEED) return

    const { page, pages } = getState()
    const next = page + Math.sign(sum)
    sum = 0
    if (next < 1 || next > pages) return
    mode = 'turned'
    turned = e.timeStamp
    goTo(next)
  }

  el.addEventListener('wheel', onWheel, { passive: false })
  return () => el.removeEventListener('wheel', onWheel)
}
