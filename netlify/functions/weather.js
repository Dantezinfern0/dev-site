const https = require('https')

const jsonResponse = (statusCode, body, headers = {}) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'public, max-age=600',
    ...headers,
  },
  body: JSON.stringify(body),
})

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') {
    return jsonResponse(405, { error: 'Method not allowed' }, { Allow: 'GET' })
  }

  const apiKey = process.env.OPENWEATHER_API_KEY
  if (!apiKey) {
    return jsonResponse(500, { error: 'Weather service is not configured.' })
  }

  const url = new URL('https://api.openweathermap.org/data/3.0/onecall')
  url.searchParams.set('lat', '40.44')
  url.searchParams.set('lon', '-79.99')
  url.searchParams.set('exclude', 'minutely,hourly,alerts')
  url.searchParams.set('units', 'imperial')
  url.searchParams.set('appid', apiKey)

  try {
    const weather = await new Promise((resolve, reject) => {
      const request = https.get(url, (response) => {
        let body = ''
        response.setEncoding('utf8')
        response.on('data', (chunk) => { body += chunk })
        response.on('end', () => {
          let data
          try {
            data = JSON.parse(body)
          } catch (error) {
            reject(new Error('Weather provider returned an invalid response.'))
            return
          }

          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(data.message || 'Weather provider request failed.'))
            return
          }
          resolve(data)
        })
      })

      request.setTimeout(10000, () => request.destroy(new Error('Weather request timed out.')))
      request.on('error', reject)
    })

    return jsonResponse(200, weather)
  } catch (error) {
    console.error('Weather API request failed:', error.message)
    return jsonResponse(502, { error: 'Unable to retrieve weather right now.' }, { 'Cache-Control': 'no-store' })
  }
}
