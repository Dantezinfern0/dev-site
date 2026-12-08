# Dante's Portfolio Page ver 2.0

[![Netlify Status](https://api.netlify.com/api/v1/badges/13a0e4b8-246c-47ee-b73c-e84932253ebc/deploy-status)](https://app.netlify.com/sites/danteharasz/deploys)

This is my portfolio site. I am working on adding things to it until you pay me to stop.

## Netlify deployment

Netlify builds the React app with `npm run build` and publishes the `build` directory. The weather widget uses a Netlify Function as a server-side proxy to OpenWeather One Call API 3.0 so the API key is not included in the browser bundle.

In the Netlify site settings, add an environment variable named `OPENWEATHER_API_KEY` containing your OpenWeather API key, then trigger a new deploy. The key must have access to One Call API 3.0. Do not put the key in source files or commit it to the repository.
