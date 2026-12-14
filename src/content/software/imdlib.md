---
description: Open-source Python package for retrieving, processing, and analysing gridded rainfall and temperature datasets from the India Meteorological Department (IMD).
---

## Overview

IMDLIB is an open-source Python package for retrieving, processing, and analysing binary gridded meteorological datasets from the India Meteorological Department (IMD). It supports daily rainfall on a 0.25° grid and daily minimum and maximum temperature on a 1° grid, exposes datasets directly as [xarray](https://docs.xarray.dev/) objects, and exports to CSV, NetCDF, and GeoTIFF.

## Installation

IMDLIB is available via conda, pip, or directly from GitHub (tested on 64-bit Windows and Linux):

```bash
conda install -c conda-forge imdlib
```

```bash
pip install imdlib
```

```bash
pip install git+https://github.com/iamsaswata/imdlib.git
```

## Usage

### Loading data

IMDLIB retrieves gridded rainfall and temperature (minimum and maximum) datasets from [IMD Pune](https://imdpune.gov.in/). A single entry point, `imd.load()`, handles downloading, caching, and reading:

```python
import imdlib as imd

# Daily rainfall over India, 2010–2018 (also supports 'tmin' and 'tmax')
data = imd.load('rain', 2010, 2018)

# Or an explicit date range
data = imd.load('tmax', '2023-04-01', '2023-06-30')
```

Downloaded files are cached locally so subsequent requests avoid redundant transfers. `load()` returns an `IMD` object immediately and reads binary files lazily on first access.

Key options of `load()`:

- `source`: `'archive'` (default) for quality-controlled annual files, or `'realtime'` for provisional daily files (including GPM rainfall via `'rain_gpm'`).
- `cache_dir`: local cache directory (also configurable globally via `imd.cache.set_dir()` or the `IMDLIB_CACHE` environment variable).
- `offline`: when `True`, disables network access and reports any files missing from the local cache.
- `parallel`: number of concurrent downloads (default `4`).

Lower-level helpers (`get_data`, `open_data`, `get_real_data`, and `open_real_data`) remain available—for example, `open_data()` reads locally stored `.grd` files directly. Note that `clip()` returns a new clipped object (`data = data.clip(...)`) rather than mutating in place.

### Regions

Built-in region lookup covers India's 36 states and union territories, 782 districts, 25 CWC river basins, 99 sub-basins, and roughly 548,000 cities, towns, and villages. Name matching is case- and accent-insensitive and recognises common historical names (such as `'Gurgaon'`).

```python
imd.regions.search('pun')                       # search region names
ts = data.region(district=['Pune', 'Nashik'])   # area-weighted mean, one column per district
kerala = data.clip(state='Kerala')              # clipped IMD object for a region
```

`region()` also accepts `state`, `city`, `basin`, `subbasin`, or a `shapefile`, and `by='district'` returns one column per district within a state.

### Data structure and xarray integration

```python
data.shape          # (days, longitudes, latitudes), e.g. (365, 135, 129)
np_array = data.data
ds = data.get_xarray()
```

`get_xarray()` returns an `xarray.Dataset` with missing values (`-999`) masked automatically:

```python
ds['rain'].mean('time').plot()
```

![Map of India coloured by mean daily rainfall, lowest in the north-west and highest on the west coast and in the north-east.](./images/imdlib-mean-rainfall.png)

### Exporting data

```python
out_dir = '/home/downloads/data'

# Time series at a single grid point as CSV (writes rain_20.03_77.23.csv)
data.to_csv('rain.csv', lat=20.03, lon=77.23, out_dir=out_dir)

# Export to NetCDF or GeoTIFF
data.to_netcdf('rain.nc', out_dir)
data.to_geotiff('rain.tif', out_dir)
```

GeoTIFF export requires the optional [rioxarray](https://corteva.github.io/rioxarray/stable/) package.

### Climate indices and spatial analysis

IMDLIB provides built-in hydroclimatic analysis tools:

- real-time daily datasets (rainfall at 0.25°, temperature at 0.5°): `imd.load(..., source='realtime')`;
- annual precipitation and temperature indices (rainy days, consecutive dry and wet days, heavy rainfall days, Rx1day/Rx5day, diurnal temperature range) with trend tests (modified Mann–Kendall, Spearman's rho, Sen's slope);
- standardised drought indices (SPI and SPEI);
- heatwave and coldwave identification following IMD criteria: `heatwave()` and `coldwave()`;
- monthly climatologies and anomalies: `climatology()` and `anomaly()`;
- regional clipping (`clip()`), area-weighted spatial means (`spatial_mean()`, `region()`), gap filling (`fill_na()`), and regridding (`remap()`).

```python
rain = imd.load('rain', 1991, 2020)

# compute() modifies the object in place; operate on a copy to preserve the original
heavy = rain.copy().compute('d64', 'A', threshold=64.5)   # annual heavy rainfall days
spi3 = rain.copy().compute('spi', 'M', timescale=3)       # 3-month SPI
```

See the [IMDLIB documentation](https://imdlib.readthedocs.io) for the complete reference of indices and options.

### NetCDF metadata conventions

NetCDF outputs follow the Climate and Forecast (CF) Metadata Conventions (version 1.7) with coordinate reference system `epsg:4326`, ensuring interoperability with standard geospatial and climate analysis tools (see the [CF Conventions](https://cfconventions.org) and [cf_xarray](https://cf-xarray.readthedocs.io/) documentation):

```text
test@test:~/data$ ncdump -h test.nc
netcdf test {
dimensions:
	time = 365 ;
	lat = 31 ;
	lon = 31 ;
variables:
	double tmax(time, lat, lon) ;
		tmax:_FillValue = NaN ;
		tmax:units = "C" ;
		tmax:long_name = "Maximum Temperature" ;
	double lat(lat) ;
		lat:_FillValue = NaN ;
		lat:axis = "Y" ;
		lat:standard_name = "latitude" ;
		lat:long_name = "latitude" ;
		lat:units = "degrees_north" ;
	double lon(lon) ;
		lon:_FillValue = NaN ;
		lon:axis = "X" ;
		lon:long_name = "longitude" ;
		lon:units = "degrees_east" ;
	int64 time(time) ;
		time:standard_name = "time" ;
		time:long_name = "time" ;
		time:units = "days since 2010-01-01" ;
		time:calendar = "proleptic_gregorian" ;

// global attributes:
		:Conventions = "CF-1.7" ;
		:title = "IMD gridded data" ;
		:source = "https://imdpune.gov.in/" ;
		:history = "2020-12-29 22:16:07.359709 Python" ;
		:references = "" ;
		:comment = "" ;
		:crs = "epsg:4326" ;
}
```
