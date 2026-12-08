import React, { Component } from 'react'
import '../styles/widget.css'
import { Container, Jumbotron } from 'reactstrap'

const weatherImages = {
  Rain: 'https://cdn.pixabay.com/photo/2013/02/21/19/11/rain-84648_1280.jpg',
  Thunderstorm: 'https://cdn.pixabay.com/photo/2013/04/01/09/22/thunderstorm-98541_1280.png',
  Drizzle: 'https://cdn.pixabay.com/photo/2016/03/31/15/03/background-1292963_1280.png',
  Clouds: 'https://cdn.pixabay.com/photo/2014/04/03/11/56/clouds-312651_1280.png',
  Snow: 'https://cdn.pixabay.com/photo/2014/04/02/14/10/cloud-306404_1280.png',
  Clear: 'https://cdn.pixabay.com/photo/2017/11/04/08/14/tree-2916763_1280.jpg',
}

const formatPittsburghTime = (unixTime, options) => {
  if (!unixTime) return '—'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    ...options,
  }).format(new Date(unixTime * 1000))
}

export default class WeatherWidget extends Component {
  constructor(props) {
    super(props)
    this.state = {
      weather: null,
      loading: true,
      error: '',
    }
  }

  async componentDidMount() {
    try {
      const response = await fetch('/.netlify/functions/weather')
      const weather = await response.json()
      if (!response.ok) {
        throw new Error(weather.error || 'Unable to load weather.')
      }
      if (!weather.current || !weather.daily || !weather.daily[0]) {
        throw new Error('The weather provider returned incomplete data.')
      }
      this.setState({ weather, loading: false })
    } catch (error) {
      this.setState({ error: error.message, loading: false })
    }
  }

  direction(degrees) {
    if (typeof degrees !== 'number') return '—'
    const directions = ['North', 'NorthEast', 'East', 'SouthEast', 'South', 'SouthWest', 'West', 'NorthWest']
    return directions[Math.round(degrees / 45) % directions.length]
  }

  render() {
    const { weather, loading, error } = this.state
    const current = weather && weather.current
    const today = weather && weather.daily && weather.daily[0]
    const condition = current && current.weather && current.weather[0]
    const description = condition && condition.description
    const image = (condition && weatherImages[condition.main]) || weatherImages.Clear
    const temperature = (value) => typeof value === 'number' ? `${Math.round(value)}°F` : '—'

    return (
      <Jumbotron>
        <Container>
          <div className="pad">
            <div className="center-flex" style={{ backgroundImage: `url(${image})` }}>
              <section>
                <h1>Current Weather</h1>
                <h3>for</h3>
                <h1>Pittsburgh, PA</h1>
                {loading && <p>Loading weather…</p>}
                {error && <p role="alert">Weather unavailable: {error}</p>}
                {current && (
                  <>
                    <h3>{formatPittsburghTime(current.dt, { month: '2-digit', day: '2-digit', year: 'numeric' })}</h3>
                    <h3>{description ? description.replace(/\b\w/g, (letter) => letter.toUpperCase()) : '—'}</h3>
                    <h1>{temperature(current.temp)}</h1>
                    <h4>High: {temperature(today.temp && today.temp.max)}</h4>
                    <h4>Low: {temperature(today.temp && today.temp.min)}</h4>
                    <h4>Sunrise: {formatPittsburghTime(current.sunrise, { hour: 'numeric', minute: '2-digit' })}</h4>
                    <h4>Sunset: {formatPittsburghTime(current.sunset, { hour: 'numeric', minute: '2-digit' })}</h4>
                    <h6>
                      Wind speed: {typeof current.wind_speed === 'number' ? `${Math.round(current.wind_speed)} mph` : '—'}{' '}
                      {this.direction(current.wind_deg)} @ {typeof current.wind_deg === 'number' ? `${current.wind_deg}°` : '—'}
                    </h6>
                    <img id="indicator" alt={description || 'Current weather'} src={image} />
                  </>
                )}
              </section>
              <p className="color-ivory">Widget by Dante Harasz</p>
            </div>
          </div>
        </Container>
      </Jumbotron>
    )
  }
}
