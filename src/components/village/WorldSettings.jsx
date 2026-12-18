import { save } from '../../utils/storage'

export default function WorldSettings({ options, setOptions, close }) {
  function change(field, value) {
    save('village.' + field, String(value))
    setOptions({ ...options, [field]: value })
    if (field === 'weather') window.dispatchEvent(new Event('village:weather'))
  }
  return (
    <>
      <div id="world-settings" role="dialog" aria-labelledby="settings-title">
        <h2 id="settings-title">World settings</h2>
        <fieldset>
          <legend>Environment</legend>
          <label>
            Daylight
            <select value={options.time} onChange={(e) => change('time', e.target.value)}>
              <option value="cycle">Day cycle</option>
              <option value="morning">Morning</option>
              <option value="afternoon">Afternoon</option>
              <option value="sunset">Sunset</option>
              <option value="night">Night</option>
            </select>
          </label>
          <label>
            Weather
            <select value={options.weather} onChange={(e) => change('weather', e.target.value)}>
              <option value="sunny">Sunny</option>
              <option value="cloudy">Cloudy</option>
              <option value="light-rain">Light rain</option>
              <option value="heavy-rain">Heavy rain</option>
              <option value="mist">Night mist</option>
            </select>
          </label>
          {[
            ['full', 'Full life', 'Flowing water, windmill, foliage and wildlife'],
            ['balanced', 'Balanced', 'Water, blades and lighter foliage'],
            ['still', 'Still world', 'No decorative motion'],
          ].map(([id, name, detail]) => (
            <label key={id}>
              <input
                type="radio"
                name="detail"
                value={id}
                checked={options.detail === id}
                onChange={() => change('detail', id)}
              />
              <span>
                {name}
                <small>{detail}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <label>
          <input
            type="checkbox"
            checked={options.dogsActive}
            onChange={(e) => change('dogsActive', e.target.checked)}
          />
          Let the dogs roam
        </label>
        <label>
          <input
            type="checkbox"
            checked={options.sprinting}
            onChange={(e) => change('sprinting', e.target.checked)}
          />
          Always run
        </label>
        <button className="secondary" onClick={close}>
          Done
        </button>
      </div>
    </>
  )
}
