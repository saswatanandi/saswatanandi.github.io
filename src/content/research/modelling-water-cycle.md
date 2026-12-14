---
title: Modelling a changing water cycle
order: 2
summary: Coupled land-surface, routing, and hydrodynamic models with dynamic vegetation and reservoir operations link catchment-scale water balance to streamflow, inundation, and water storage.
image: cwis-pipeline
thumbnail: modelling-water-cycle-card.svg
figures:
  - image: model-chain-india.svg
    alt: Schematic landscape of the coupled modelling chain. On a forested hillslope divided into grid cells with soil layers, rain falls and water evaporates; runoff and baseflow from the land-surface model VIC drain to a river. The river routing model RAPID carries the flow through a reservoir behind a dam, and the hydrodynamic model LISFLOOD-FP spreads the water beyond the river banks across a floodplain with houses.
    caption: Coupling a land-surface model (VIC) with river routing (RAPID) and floodplain hydraulics (LISFLOOD-FP).
image_alt: The CWIS workflow in six stages. Data acquisition and assimilation (meteorological, satellite vegetation and AI vegetation-forecast toolboxes) feeds hydrologic simulation with the VIC model at 1 km, daily, and a forecast run. Results are verified against CDEC and SNOTEL stations, with re-calibration when unsatisfactory, stored in a hydrologic data bank with an API, and delivered through a web application.
image_caption: Workflow of the California Water Information System (CWIS), from data acquisition and assimilation to web delivery.
collaborators: []
funding: []
---

Large-scale hydrological models commonly prescribe vegetation as a static, repeating seasonal climatology. In reality, vegetation structure evolves continuously following wildfire, drought-induced mortality, forest treatments such as thinning and prescribed burning, and shifts in agricultural cropping and irrigation, as well as during subsequent landscape recovery. Because vegetation strongly controls water and energy partitioning between the atmosphere, soils, and streamflow, static parameterisations fail to capture both disturbance impacts and post-disturbance recovery trajectories.

Through the California Water Information System (CWIS), my research addresses this limitation using an operational 1 km resolution VIC land-surface modelling framework spanning California. By assimilating near-real-time satellite vegetation observations, CWIS tracks land-cover dynamics across disturbance, management, and recovery, producing statewide estimates of soil moisture, evapotranspiration, snow water equivalent, and runoff to support drought monitoring and post-fire hydrological assessment.

<!-- figure -->

This effort builds on earlier work across Indian river basins, where I developed an integrated modelling chain coupling the VIC land-surface model with RAPID river routing and LISFLOOD-FP floodplain hydrodynamics to simulate catchment runoff, channel flow, and inundation within a unified framework. Incorporating reservoir operations into the routing scheme further accounts for human flow regulation. Collectively, these efforts advance a physically consistent representation of the terrestrial water cycle shaped jointly by climate, evolving land cover, and water management.

<!-- figure 2 -->
