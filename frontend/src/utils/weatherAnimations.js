// Weather Lottie Animation URLs
// These are free Lottie animations from LottieFiles

export const weatherAnimations = {
  'Clear': 'https://lottie.host/4f3f3f3f-3f3f-3f3f-3f3f-3f3f3f3f3f3f/sunny.json',
  'Clouds': 'https://lottie.host/cloudy-animation.json',
  'Rain': 'https://lottie.host/rain-animation.json',
  'Drizzle': 'https://lottie.host/drizzle-animation.json',
  'Thunderstorm': 'https://lottie.host/thunder-animation.json',
  'Snow': 'https://lottie.host/snow-animation.json',
  'Mist': 'https://lottie.host/mist-animation.json',
  'Haze': 'https://lottie.host/haze-animation.json',
  'Fog': 'https://lottie.host/fog-animation.json'
};

// Fallback: Simple inline Lottie JSON for rain
export const rainAnimation = {
  "v": "5.7.4",
  "fr": 30,
  "ip": 0,
  "op": 60,
  "w": 200,
  "h": 200,
  "nm": "Rain",
  "ddd": 0,
  "assets": [],
  "layers": [
    {
      "ddd": 0,
      "ind": 1,
      "ty": 4,
      "nm": "Raindrop",
      "sr": 1,
      "ks": {
        "o": { "a": 0, "k": 100 },
        "r": { "a": 0, "k": 0 },
        "p": {
          "a": 1,
          "k": [
            { "t": 0, "s": [100, 0], "e": [100, 200] },
            { "t": 30, "s": [100, 200] }
          ]
        },
        "a": { "a": 0, "k": [0, 0] },
        "s": { "a": 0, "k": [100, 100] }
      },
      "ao": 0,
      "shapes": [
        {
          "ty": "gr",
          "it": [
            {
              "ty": "rc",
              "d": 1,
              "s": { "a": 0, "k": [2, 20] },
              "p": { "a": 0, "k": [0, 0] },
              "r": { "a": 0, "k": 0 }
            },
            {
              "ty": "fl",
              "c": { "a": 0, "k": [0.5, 0.7, 1, 1] },
              "o": { "a": 0, "k": 100 }
            }
          ]
        }
      ],
      "ip": 0,
      "op": 60,
      "st": 0
    }
  ]
};

// Cloud animation
export const cloudAnimation = {
  "v": "5.7.4",
  "fr": 30,
  "ip": 0,
  "op": 90,
  "w": 200,
  "h": 200,
  "nm": "Cloud",
  "ddd": 0,
  "assets": [],
  "layers": [
    {
      "ddd": 0,
      "ind": 1,
      "ty": 4,
      "nm": "Cloud",
      "sr": 1,
      "ks": {
        "o": { "a": 0, "k": 80 },
        "r": { "a": 0, "k": 0 },
        "p": {
          "a": 1,
          "k": [
            { "t": 0, "s": [50, 100], "e": [150, 100] },
            { "t": 90, "s": [150, 100] }
          ]
        },
        "a": { "a": 0, "k": [0, 0] },
        "s": { "a": 0, "k": [100, 100] }
      },
      "ao": 0,
      "shapes": [
        {
          "ty": "gr",
          "it": [
            {
              "ty": "el",
              "d": 1,
              "s": { "a": 0, "k": [60, 40] },
              "p": { "a": 0, "k": [0, 0] }
            },
            {
              "ty": "fl",
              "c": { "a": 0, "k": [0.9, 0.9, 0.9, 1] },
              "o": { "a": 0, "k": 100 }
            }
          ]
        }
      ],
      "ip": 0,
      "op": 90,
      "st": 0
    }
  ]
};

// Sun animation
export const sunAnimation = {
  "v": "5.7.4",
  "fr": 30,
  "ip": 0,
  "op": 120,
  "w": 200,
  "h": 200,
  "nm": "Sun",
  "ddd": 0,
  "assets": [],
  "layers": [
    {
      "ddd": 0,
      "ind": 1,
      "ty": 4,
      "nm": "Sun",
      "sr": 1,
      "ks": {
        "o": { "a": 0, "k": 100 },
        "r": {
          "a": 1,
          "k": [
            { "t": 0, "s": [0], "e": [360] },
            { "t": 120, "s": [360] }
          ]
        },
        "p": { "a": 0, "k": [100, 100] },
        "a": { "a": 0, "k": [0, 0] },
        "s": { "a": 0, "k": [100, 100] }
      },
      "ao": 0,
      "shapes": [
        {
          "ty": "gr",
          "it": [
            {
              "ty": "el",
              "d": 1,
              "s": { "a": 0, "k": [80, 80] },
              "p": { "a": 0, "k": [0, 0] }
            },
            {
              "ty": "fl",
              "c": { "a": 0, "k": [1, 0.8, 0.2, 1] },
              "o": { "a": 0, "k": 100 }
            }
          ]
        }
      ],
      "ip": 0,
      "op": 120,
      "st": 0
    }
  ]
};

// Get animation by weather condition
export const getWeatherAnimation = (condition) => {
  switch (condition) {
    case 'Clear':
      return sunAnimation;
    case 'Clouds':
      return cloudAnimation;
    case 'Rain':
    case 'Drizzle':
      return rainAnimation;
    default:
      return cloudAnimation;
  }
};

// Alert severity animations
export const alertAnimations = {
  severe: {
    icon: '⚡',
    color: '#ef4444',
    animation: 'pulse'
  },
  high: {
    icon: '⚠️',
    color: '#f97316',
    animation: 'shake'
  },
  medium: {
    icon: '🌧️',
    color: '#f59e0b',
    animation: 'bounce'
  },
  low: {
    icon: 'ℹ️',
    color: '#10b981',
    animation: 'fade'
  }
};
