import sunny  from '../assets/weather/sunny.jpg';
import cloudy from '../assets/weather/cloudy.jpg';
import rainy  from '../assets/weather/rainy.jpg';
import stormy from '../assets/weather/stormy.jpg';

const weather_type = {
  Clear:        { name: 'sunny',  image: sunny  },
  Clouds:       { name: 'cloudy', image: cloudy },
  Rain:         { name: 'rainy',  image: rainy  },
  Drizzle:      { name: 'rainy',  image: rainy  },
  Thunderstorm: { name: 'stormy', image: stormy },
  Snow:         { name: 'cloudy', image: cloudy },
  Mist:         { name: 'cloudy', image: cloudy },
  Haze:         { name: 'cloudy', image: cloudy },
  Fog:          { name: 'cloudy', image: cloudy },
};

export default weather_type;