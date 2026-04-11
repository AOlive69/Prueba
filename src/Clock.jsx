import { useState, useEffect, useRef, useCallback } from 'react'

function Clock() {
  const [time, setTime] = useState(new Date())
  const [mode, setMode] = useState('clock') // clock, stopwatch, timer
  const [stopwatchMs, setStopwatchMs] = useState(0)
  const [stopwatchRunning, setStopwatchRunning] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(300) // 5 min default
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerInput, setTimerInput] = useState(5)
  const [timerDone, setTimerDone] = useState(false)
  const intervalRef = useRef(null)

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Stopwatch
  useEffect(() => {
    if (stopwatchRunning) {
      const start = Date.now() - stopwatchMs
      intervalRef.current = setInterval(() => {
        setStopwatchMs(Date.now() - start)
      }, 10)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [stopwatchRunning])

  // Timer
  useEffect(() => {
    if (timerRunning && timerSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setTimerRunning(false)
            setTimerDone(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [timerRunning])

  const formatStopwatch = useCallback((ms) => {
    const mins = Math.floor(ms / 60000)
    const secs = Math.floor((ms % 60000) / 1000)
    const centis = Math.floor((ms % 1000) / 10)
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`
  }, [])

  const formatTimer = useCallback((s) => {
    const mins = Math.floor(s / 60)
    const secs = s % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }, [])

  // Analog clock calculations
  const hours = time.getHours() % 12
  const minutes = time.getMinutes()
  const seconds = time.getSeconds()
  const hourDeg = (hours + minutes / 60) * 30
  const minuteDeg = (minutes + seconds / 60) * 6
  const secondDeg = seconds * 6

  return (
    <div className="clock-container">
      <div className="tabs">
        <button className={mode === 'clock' ? 'active' : ''} onClick={() => setMode('clock')}>
          Reloj
        </button>
        <button className={mode === 'stopwatch' ? 'active' : ''} onClick={() => setMode('stopwatch')}>
          Cronómetro
        </button>
        <button className={mode === 'timer' ? 'active' : ''} onClick={() => setMode('timer')}>
          Temporizador
        </button>
      </div>

      {mode === 'clock' && (
        <div className="clock-view">
          <svg className="analog-clock" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="95" className="clock-face" />
            {[...Array(12)].map((_, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180)
              const x1 = 100 + 80 * Math.cos(angle)
              const y1 = 100 + 80 * Math.sin(angle)
              const x2 = 100 + 90 * Math.cos(angle)
              const y2 = 100 + 90 * Math.sin(angle)
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tick" />
            })}
            {[...Array(60)].map((_, i) => {
              if (i % 5 === 0) return null
              const angle = (i * 6 - 90) * (Math.PI / 180)
              const x1 = 100 + 85 * Math.cos(angle)
              const y1 = 100 + 85 * Math.sin(angle)
              const x2 = 100 + 90 * Math.cos(angle)
              const y2 = 100 + 90 * Math.sin(angle)
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tick-small" />
            })}
            <line
              x1="100" y1="100"
              x2={100 + 50 * Math.cos((hourDeg - 90) * Math.PI / 180)}
              y2={100 + 50 * Math.sin((hourDeg - 90) * Math.PI / 180)}
              className="hand hour-hand"
            />
            <line
              x1="100" y1="100"
              x2={100 + 70 * Math.cos((minuteDeg - 90) * Math.PI / 180)}
              y2={100 + 70 * Math.sin((minuteDeg - 90) * Math.PI / 180)}
              className="hand minute-hand"
            />
            <line
              x1="100" y1="100"
              x2={100 + 75 * Math.cos((secondDeg - 90) * Math.PI / 180)}
              y2={100 + 75 * Math.sin((secondDeg - 90) * Math.PI / 180)}
              className="hand second-hand"
            />
            <circle cx="100" cy="100" r="4" className="center-dot" />
          </svg>
          <div className="digital-time">
            {time.toLocaleTimeString('es-ES')}
          </div>
          <div className="date">
            {time.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      )}

      {mode === 'stopwatch' && (
        <div className="stopwatch-view">
          <div className="stopwatch-display">{formatStopwatch(stopwatchMs)}</div>
          <div className="controls">
            <button
              className={stopwatchRunning ? 'btn-stop' : 'btn-start'}
              onClick={() => setStopwatchRunning(!stopwatchRunning)}
            >
              {stopwatchRunning ? 'Parar' : 'Iniciar'}
            </button>
            <button
              className="btn-reset"
              onClick={() => { setStopwatchRunning(false); setStopwatchMs(0) }}
            >
              Reiniciar
            </button>
          </div>
        </div>
      )}

      {mode === 'timer' && (
        <div className="timer-view">
          {!timerRunning && timerSeconds === timerInput * 60 && !timerDone && (
            <div className="timer-setup">
              <label>Minutos:</label>
              <input
                type="number"
                min="1"
                max="99"
                value={timerInput}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(99, Number(e.target.value)))
                  setTimerInput(val)
                  setTimerSeconds(val * 60)
                }}
              />
            </div>
          )}
          <div className={`timer-display ${timerDone ? 'timer-done' : ''} ${timerSeconds <= 10 && timerRunning ? 'timer-warning' : ''}`}>
            {formatTimer(timerSeconds)}
          </div>
          {timerDone && <div className="timer-alert">Tiempo terminado!</div>}
          <div className="controls">
            <button
              className={timerRunning ? 'btn-stop' : 'btn-start'}
              onClick={() => {
                if (timerDone) {
                  setTimerDone(false)
                  setTimerSeconds(timerInput * 60)
                } else {
                  setTimerRunning(!timerRunning)
                }
              }}
            >
              {timerDone ? 'Nuevo' : timerRunning ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              className="btn-reset"
              onClick={() => {
                setTimerRunning(false)
                setTimerDone(false)
                setTimerSeconds(timerInput * 60)
              }}
            >
              Reiniciar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Clock
