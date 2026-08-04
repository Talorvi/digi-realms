# First Reach worldbuilding plan

## Purpose

Build a small, coherent playable territory around Nova Nest while leaving visible routes into a much
larger world. The first map should feel like a real place with water flow, elevation, settlements,
seasonal ecology, and travel constraints rather than a menu of disconnected biomes.

`First Reach` is a working geographic label. Existing stable region and settlement keys remain
unchanged until a dedicated content migration is approved.

## Worldbuilding principles

1. Begin with one inhabited hub and three deeply developed field regions.
2. Let geography explain climate, resources, hazards, and creature behaviour.
3. Show distant landmarks before they become playable.
4. Expand through roads, waterways, passes, and ecological transitions, not portal lists.
5. Keep the tone organic, grounded, enigmatic, and lightly fairytale-like.
6. Treat old technical structures as weathered parts of the landscape rather than constant neon
   digital imagery.
7. Make settlements depend on creatures and local ecology without making creatures simple tools.
8. Use recurring seasons and migrations instead of disposable one-off content.

## First playable territory

The first slice is the mapped land surrounding Nova Nest.

```text
                         locked northern pass
                    Thunderpeak / Stormwatch hints
                               ▲
                               │
                     Windscar Canopy
                          high forest
                               │
western road ── Nova Nest ── Rootglass Ravine ── locked eastern descent
Bloomhollow      hub             stone and roots      Deep Circuit / Gearford hints
     hints           \
                      \
                  Mosslight Shallows
                    flooded lowland
                          │
                   locked waterway
              Moonroot Marsh / coast hints
```

### Nova Nest

Role: social and functional hub.

- nursery and partner care;
- expedition lodge;
- workshop and supply storage;
- weather board and future observatory;
- market square and seasonal decorations;
- paths visibly leading toward all three regions;
- conversations and notices that mention places beyond the current map.

Nova Nest should feel protected but not metropolitan. It is a settlement grown around shelter,
water access, old foundations, and cooperative creature labour.

### Mosslight Shallows

Geography: low wetland fed by runoff from the canopy and underground seepage from Rootglass.

- primary themes: shallow water, roots, moss, medicinal growth, fog;
- current materials: organic matter, medicinal samples, living cultures;
- natural connection: future Moonroot Marsh and coastal water routes;
- core mystery: why some submerged root systems remember paths that no longer exist.

### Rootglass Ravine

Geography: exposed fault where living roots pass through translucent mineral strata and buried
structures.

- primary themes: stone, roots, salvage, thermal contrast, echoes;
- current materials: mineral fragments, salvaged components, anomalous residue;
- natural connection: future Deep Circuit Ruins, quarry settlements, and Gearford;
- core mystery: whether the glass layers grew around the ruins or the ruins induced the glass.

### Windscar Canopy

Geography: elevated forest edge above the two lower regions, exposed to regional pressure systems.

- primary themes: wind, suspended routes, seed flight, unstable bridges, distant views;
- current materials: organic matter, mineral fragments, salvaged components;
- natural connection: future Thunderpeak Highlands, Stormwatch, and Cloudveil routes;
- core mystery: repeating migration paths that seem older than the present forest.

## Local seasonal expressions

| Global season | Mosslight Shallows | Rootglass Ravine | Windscar Canopy |
|---|---|---|---|
| Rootwake | channels reopen; cold fog and new shoots | mineral seep and root pressure | rising currents and nesting calls |
| Bloomreach | medicinal bloom and abundant cultures | roots widen old fractures | seed flights and dense canopy growth |
| High Sol | warm rain, spores, sudden storms | glass heat and exposed deep seams | storm crown, lightning, dangerous updrafts |
| Driftfall | water recedes and roots become walkable | dust currents reveal salvage | long migrations and heavy seed fall |
| Deepquiet | still water preserves tracks | frost opens fine mineral cracks | ice currents and unusually clear horizons |

Seasonal expressions should change encounter weights, observations, material availability, ambience,
and route descriptions. They should not replace the weather currently active at a specific event.

## Expansion model

Every future region definition should contain:

- stable key and display name;
- map coordinates and elevation;
- adjacent region keys and route types;
- climate biases used by the seeded weather model;
- watershed or prevailing-current relationship;
- settlement and ecological relationships;
- seasonal expression keys;
- species pools and migration links;
- materials, hazards, mysteries, and research milestones;
- one visible continuation into a still-unmapped area.

The world map should be a graph with spatial coordinates, not a fixed raster. This allows new regions
to be added beyond current borders without redrawing the entire world or changing existing travel
relationships.

## First content scope

The first seasonal world release should include only:

- Nova Nest;
- the three existing expedition regions;
- five global seasons;
- fifteen local seasonal expressions;
- two special intercalary days;
- one seasonal encounter overlay per region and season;
- one seasonal research observation per region and season;
- lightweight hub ambience for each global season;
- locked map exits teasing four future directions.

It should not yet include a planet-scale map, political borders, dozens of settlements, lunar phases,
worldwide trade simulation, or season-exclusive permanent evolutions.

## Later expansion directions

1. West: Bloomhollow and Verdant Bloomwilds — clinics, nurseries, fungal and plant ecologies.
2. North: Thunderpeak and Stormwatch — altitude, defense corridors, violent pressure systems.
3. East: Deep Circuit Ruins and Gearford — buried infrastructure, craft settlements, salvage politics.
4. South: Moonroot Marsh and Coral Byte Coast — tidal ecosystems, water routes, deep-trench archives.
5. Above: Cloudveil Isles — aerial travel and long-range weather observation.
6. Below: deep root and ocean networks — ancient ecology and world-history layers.
