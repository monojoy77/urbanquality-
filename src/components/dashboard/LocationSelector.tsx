'use client';

import React, { useMemo, useState } from 'react';
import { Check, MapPin, Navigation, Search, X } from 'lucide-react';
import { POPULAR_CITIES, CityPreset } from '@/lib/constants/cities';

interface LocationSelectorProps {
  currentCity: string;
  onSelectCity: (city: CityPreset) => void;
  onUseGps: () => void;
  isLoadingGps?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  currentCity,
  onSelectCity,
  onUseGps,
  isLoadingGps = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const filteredCities = useMemo(() => POPULAR_CITIES.filter((city) =>
    city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.state?.toLowerCase().includes(searchQuery.toLowerCase())
  ), [searchQuery]);

  const selectCity = (city: CityPreset) => {
    onSelectCity(city);
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const exactMatch = POPULAR_CITIES.find((city) =>
      city.name.toLowerCase() === searchQuery.trim().toLowerCase()
    );
    if (exactMatch) selectCity(exactMatch);
    else setIsDropdownOpen(true);
  };

  return (
    <div className="uqa-location-picker">
      <div className="uqa-location-presets" aria-label="Popular city locations">
        {POPULAR_CITIES.slice(0, 5).map((city) => {
          const selected = city.name.toLowerCase() === currentCity.toLowerCase();
          return (
            <button
              key={city.name}
              type="button"
              className={`uqa-city-chip${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => selectCity(city)}
            >
              {city.name}{selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <form className="uqa-location-search" onSubmit={submitSearch} role="search">
        <label className="sr-only" htmlFor="uqa-city-search">Find a listed city</label>
        <Search className="uqa-search-icon h-4 w-4" aria-hidden="true" />
        <input
          id="uqa-city-search"
          type="search"
          aria-expanded={isDropdownOpen && searchQuery.trim().length > 0}
          aria-controls="uqa-city-options"
          aria-describedby="uqa-city-search-help"
          value={searchQuery}
          onChange={(event) => { setSearchQuery(event.target.value); setIsDropdownOpen(true); }}
          onFocus={() => setIsDropdownOpen(true)}
          onKeyDown={(event) => { if (event.key === 'Escape') setIsDropdownOpen(false); }}
          placeholder="Search listed cities"
          autoComplete="off"
        />
        {searchQuery && (
          <button type="button" className="uqa-search-clear" aria-label="Clear city search" onClick={() => { setSearchQuery(''); setIsDropdownOpen(false); }}>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        {isDropdownOpen && searchQuery.trim().length > 0 && (
          <ul id="uqa-city-options" className="uqa-city-options" aria-label="Matching listed cities">
            {filteredCities.length ? filteredCities.map((city) => (
              <li key={city.name}>
                <button type="button" onClick={() => selectCity(city)}>
                  <span><strong>{city.name}</strong><small>{[city.state, city.country].filter(Boolean).join(', ')}</small></span>
                  <span className="uqa-city-coordinates">{city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}</span>
                </button>
              </li>
            )) : (
              <li className="uqa-no-city-match">
                No matching city preset. Choose a listed city or use your current location.
              </li>
            )}
          </ul>
        )}
        <span id="uqa-city-search-help" className="sr-only">Search is limited to the city presets currently included in this app.</span>
      </form>

      <button type="button" className="uqa-location-gps" onClick={onUseGps} disabled={isLoadingGps}>
        <Navigation className={`h-4 w-4${isLoadingGps ? ' animate-spin' : ''}`} aria-hidden="true" />
        <span>{isLoadingGps ? 'Locating' : 'Use my location'}</span>
      </button>
      <span className="uqa-location-label"><MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {currentCity}</span>
    </div>
  );
};
