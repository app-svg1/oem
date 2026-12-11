"""Every product for the catalog, with where its data comes from in bestfor.boats facts.json.

Refs: "<guide>.p" = the guide's pick, "<guide>.aN" = alternative N, "<guide>.rN" = comparison row N,
"<brand-slug>.LN" = product line N on the brand. The first ref is the main source; later refs add
sources (and fill specs only when the product has fewer than 3).
Options: desc= (override description, None to leave it out), nodesc=True, models= (override list).
"""

GUIDES = {
    "bilge": "best-bilge-pump",
    "cleaner": "best-boat-cleaner",
    "fenders": "best-boat-fenders",
    "polisher": "best-boat-polisher-and-compound",
    "prop": "best-boat-propeller",
    "ceramic": "best-marine-ceramic-coating",
    "lj": "best-life-jackets",
    "live": "best-livewell-and-washdown-pump",
    "amp": "best-marine-amplifier",
    "lith": "best-marine-lithium-battery",
    "spk": "best-marine-speakers",
    "toilet": "best-marine-toilet",
    "varnish": "best-marine-varnish",
    "anodes": "best-boat-anodes",
    "shore": "best-shore-power-connector",
    "trim": "best-trim-tabs",
}

PRODUCTS = []


def P(slug, category, brand, name, *refs, **opts):
    PRODUCTS.append({"slug": slug, "category": category, "brand": brand, "name": name, "refs": list(refs), "opts": opts})


# ---------------------------------------------------------------- Electrical and power
c = "lithium-batteries"
P("abyss-12v-120ah-dual-purpose-lithium", c, "Abyss Battery", "12V 120Ah Dual Purpose Lithium Marine Battery", "lith.p", "lith.r0")
P("abyss-12v-60ah-dual-purpose-lithium", c, "Abyss Battery", "12V 60Ah Dual Purpose Lithium Marine Battery", "lith.a0")
P("abyss-24v-60ah-lithium-trolling-motor", c, "Abyss Battery", "24V 60Ah Lithium Trolling Motor Battery", "lith.a1")
P("abyss-36v-60ah-lithium-trolling-motor", c, "Abyss Battery", "36V 60Ah Lithium Trolling Motor Battery", "lith.a2")
P("abyss-36v-105ah-lithium-trolling-motor", c, "Abyss Battery", "36V 105Ah Lithium Trolling Motor Battery", "lith.a3")
P("abyss-seal-36v-105ah-trolling-motor", c, "Abyss Battery", "SEAL 36V 105Ah Trolling Motor Battery", "lith.a4", "abyss-battery.L1")
P("abyss-12v-206ah-dual-purpose-nmea-lithium", c, "Abyss Battery", "12V 206Ah Dual Purpose NMEA Marine Lithium Battery", "lith.a5", "lith.r1")
P("abyss-12v-460ah-dual-purpose-nmea-lithium", c, "Abyss Battery", "12V 460Ah Dual Purpose NMEA Lithium Marine Battery", "lith.a6")
P("abyss-fishing-reel-batteries", c, "Abyss Battery", "Fishing reel batteries", "abyss-battery.L3",
  desc="Lithium batteries for electric fishing reels.")
P("battle-born-100ah-12v-lifepo4", c, "Battle Born", "100Ah 12V LiFePO4 Deep Cycle Battery (BB10012)", "lith.r2")
P("dakota-lithium-12v-100ah-group-24", c, "Dakota Lithium", "12V 100Ah LiFePO4 Deep Cycle Battery (Group 24)", "lith.r3")
P("litime-12v-100ah-group-24-dual-purpose", c, "LiTime", "12V 100Ah 900 CCA Group 24 Dual Purpose Marine Lithium Battery", "lith.r4")

c = "shore-power-cords"
P("smartplug-30-amp-combo-kit", c, "SmartPlug", "30 Amp Combo Kit (B30ASSY)", "shore.p", "shore.r0", "smartplug.L0")
P("smartplug-30a-inlet-15a-wall-plug-cordset", c, "SmartPlug", "30A Inlet with 30 Amp Female Connector to 15 Amp Wall Plug Cordset", "shore.a0", "smartplug.L1")
P("smartplug-dual-configuration-cordset-30a", c, "SmartPlug", "Dual Configuration Cordset, 30 Amp 125V", "shore.a1", "shore.r1")
P("smartplug-50-amp-combo-kit-and-cordset", c, "SmartPlug", "50 Amp Combo Kit (B50ASSY) and 50 Amp Dual Configuration Cordset", "shore.a2", "shore.r2")
P("smartplug-50a-to-30a-adapter-c50044l530p", c, "SmartPlug", "50A Female to 30A Male Twist-Type Connector (C50044L530P)", "shore.a3")
P("smartplug-elci-sensor-breaker-combo-kit", c, "SmartPlug", "ELCI Sensor and Breaker Combo Kit", "shore.a4", "smartplug.L3")
P("smartplug-16a-32a-inlets-and-connectors", c, "SmartPlug", "16 Amp and 32 Amp Inlets, Connectors and Combo Kits", "shore.a5")
P("hubbell-hbl303ss-hull-inlet", c, "Hubbell", "HBL303SS Twist-Lock Marine Grade Hull Inlet", "shore.r3")
P("hubbell-hbl61cm08-ship-to-shore-cableset", c, "Hubbell", "HBL61CM08 Twist-Lock Ship to Shore Cableset", "shore.r4")
P("hubbell-hbl61cm52-ship-to-shore-cableset", c, "Hubbell", "HBL61CM52 Twist-Lock Ship to Shore Cableset", "shore.r5")

c = "switches-and-outlets"
P("perko-battery-switches", c, "Perko", "Battery switches", "perko.L3")
P("pi-switch-programmable-switch", c, "Interactive Technologies", "Pi Switch programmable switch", "interactive-technologies.L0")
P("scanstrut-chargers-and-outlets", c, "Scanstrut", "Wireless chargers, USB chargers and outlets", "scanstrut.L0")
P("scanstrut-ventura-series-outlets", c, "Scanstrut", "Ventura Series outlets", "scanstrut.L1")
P("smartplug-28v-dc-power-system", c, "SmartPlug", "28V DC power system", "smartplug.L2")

c = "marine-wire"
P("cameron-connect-marine-wire-and-cable", c, "Cameron Connect", "Marine wire and cable", "cameron-connect.L0")
P("cobra-boat-cable-ul1426", c, "Cobra Wire & Cable", "Boat Cable UL1426 (round and flat)", "cobra-wire-cable.L0")
P("cobra-x-flex-power-cable", c, "Cobra Wire & Cable", "X-Flex flexible power cable", "cobra-wire-cable.L1")
P("cobra-ul-3311-battery-cable", c, "Cobra Wire & Cable", "UL 3311 Battery Cable", "cobra-wire-cable.L2")
P("cobra-ul-csa-hook-up-wire", c, "Cobra Wire & Cable", "UL and CSA hook-up wire", "cobra-wire-cable.L3")
P("zipstiks-wire-management-strips", c, "ZipStiks", "ZipStik wire management strips", "zipstiks.L0")

# ---------------------------------------------------------------- Lighting and navigation
P("perko-navigation-lights", "navigation-lights", "Perko", "Navigation lights", "perko.L0")
P("perko-searchlights", "spotlights-and-floodlights", "Perko", "Searchlights (Solar Ray and XR Series)", "perko.L1")
P("perko-lightship-series", "spotlights-and-floodlights", "Perko", "Lightship Series LED lights", "perko.L2")
P("astel-equator-underwater-lights", "underwater-lights", "Astel", "EQUATOR series underwater lights", "astel.L0")
P("ritchie-magnetic-compasses", "compasses", "Ritchie", "Magnetic compasses", "ritchie.L0")

# ---------------------------------------------------------------- Audio and electronics
c = "marine-speakers"
P("modus-mzs-6-5msp-marine-coaxial-speakers", c, "Modus", "MZS-6.5MSP 6.5 in Marine Coaxial Speakers (Mezzo series)", "spk.p", "spk.r0")
P("modus-gx-65-coaxial-speakers", c, "Modus", "GX-65B / GX-65W 6.5 in Coaxial Speakers (Gateway series)", "spk.a1", "spk.r1")
P("modus-mzs-8-8msp-marine-coaxial-speakers", c, "Modus", "MZS-8.8MSP 8.8 in Marine Coaxial Speakers", "spk.a4")
P("boss-audio-mpwt50-wake-tower-speakers", c, "BOSS Audio", "MPWT50 5.25 in Wake Tower Speakers", "spk.a6")
P("boss-audio-mr60b-marine-speakers", c, "BOSS Audio", "MR60B Marine Speakers", "spk.r2")
P("kicker-km654-coaxial-speakers", c, "KICKER", "KM654 6.5 in 4 ohm Coaxial Speakers", "spk.r3")
P("fusion-signature-series-3-classic-speakers", c, "Fusion", "Signature Series 3 6.5 in Classic Speakers", "spk.r4")
P("kenwood-kfc-1653mrw-marine-speakers", c, "Kenwood", "KFC-1653MRW Marine Speakers", "spk.r5")

c = "marine-stereos"
P("modus-mx12-marine-receiver", c, "Modus", "MX12 Marine Receiver", "spk.a2")
P("modus-mx23-marine-receiver", c, "Modus", "MX23 Marine Receiver", "spk.a3")
P("boss-audio-mckgb350b-6-gauge-receiver-package", c, "BOSS Audio", "MCKGB350B.6 Gauge Receiver and 6.5 in Speaker Package", "spk.a0")

c = "marine-amplifiers"
P("modus-mza-8m-8-channel-marine-amplifier", c, "Modus", "Mezzo MZA-8M 8-Channel Marine Amplifier", "amp.p", "amp.r0", "spk.a5")
P("modus-mza-6m-6-channel-marine-amplifier", c, "Modus", "MZA-6M 6-Channel Marine Amplifier", "amp.a0", "amp.r1")
P("jl-audio-mv800-8i-marine-amplifier", c, "JL Audio", "MV800/8i 8-Channel Marine Amplifier", "amp.r2")
P("fusion-signature-series-sg-da82000-amplifier", c, "Fusion", "Signature Series SG-DA82000 8-Channel Amplifier", "amp.r3")

c = "electronics-mounts"
P("scanstrut-electronics-mounts", c, "Scanstrut", "Mounts for radar, Starlink, tablets and cameras", "scanstrut.L2")
P("scanstrut-cable-seals", c, "Scanstrut", "Cable seals", "scanstrut.L3")

# ---------------------------------------------------------------- Propulsion, trim and anodes
c = "propellers"
P("turning-point-hustler-aluminum-propeller", c, "Turning Point", "Hustler Aluminum Propeller", "prop.p", "prop.r0", "turning-point.L0")
P("turning-point-hustler-3-blade", c, "Turning Point", "Hustler 3 Blade (6-74 hp)", "prop.a0")
P("turning-point-hustler-swept-cleaver-4-blade", c, "Turning Point", "Hustler Swept Cleaver (4 blade)", "prop.a2")
P("turning-point-hustler-dual-geometry-4-blade", c, "Turning Point", "Hustler Dual Geometry (4 blade)", "prop.a3")
P("turning-point-express-stainless-propellers", c, "Turning Point", "Express Stainless Steel Propellers (Mach3, Mach3 OS, Mach4)", "prop.r1", "turning-point.L1",
  desc=None, use_line_desc=True)
P("turning-point-express-mach3-9-9-to-74-hp", c, "Turning Point", "Express Mach3 (9.9 hp Bigfoot to 74 hp)", "prop.a1")
P("turning-point-express-mach3-3-blade", c, "Turning Point", "Express Mach3 (3 blade)", "prop.a4")
P("turning-point-express-mach3-os", c, "Turning Point", "Express Mach3 OS", "prop.a5")
P("turning-point-masterguard-hub-kits", c, "Turning Point", "MasterGuard Hub Kit Systems", "turning-point.L2")
P("michigan-wheel-vortex-propeller", c, "Michigan Wheel", "Vortex Propeller (Series A to E)", "prop.r2")
P("yamaha-aluminum-propeller", c, "Yamaha", "Aluminum Propeller", "prop.r3")
P("yamaha-painted-stainless-steel-propeller", c, "Yamaha", "Painted Stainless Steel Propeller", "prop.r4")

c = "trim-tabs"
P("bennett-standard-hydraulic-trim-tabs", c, "Bennett", "Standard (Classic) Hydraulic Trim Tab System", "trim.p", "trim.r0")
P("bennett-slt6-self-leveling-tabs", c, "Bennett", "Self-Leveling Tabs SLT6", "trim.a0", "trim.r2", "bennett.L1")
P("bennett-slt10-self-leveling-tabs", c, "Bennett", "Self-Leveling Tabs SLT10", "trim.a1", "trim.r2", "bennett.L1")
P("bennett-bolt-electric-trim-tabs", c, "Bennett", "BOLT Electric Trim Tab System", "trim.a2", "trim.r1", "bennett.L0")
P("bennett-sport-m80-m120-hydraulic", c, "Bennett", "Sport M80 and M120 Hydraulic Trim Tab Systems", "trim.a3")
P("bennett-performance-sport-tabs", c, "Bennett", "Performance Sport Tab Systems", "trim.a4")
P("bennett-bolt-high-performance", c, "Bennett", "BOLT High Performance Trim Tab Systems", "trim.a5")
P("bennett-premier-line-xpt-bxt-sst", c, "Bennett", "Premier Line XPT, BXT and SST Trim Tab Systems", "trim.a6", "trim.r3", "bennett.L2")
P("bennett-trim-tab-controls-and-indicators", c, "Bennett", "Trim tab controls and indicators", "bennett.L3")
P("lenco-100-series-standard-mount", c, "Lenco Marine", "100 Series Standard Mount Kits (12 V)", "trim.r4")
P("lenco-100-series-extreme-duty", c, "Lenco Marine", "100 Series Extreme Duty (XD) Performance Kits (12 V)", "trim.r5")
P("zipwake-series-s", c, "Zipwake", "Series S trim system", "trim.r6")
P("zipwake-series-e", c, "Zipwake", "Series E trim system", "trim.r7")

c = "anodes"
P("martyr-premium-aluminum-anodes", c, "Martyr", "Premium Aluminum Anodes", "anodes.p", "anodes.r0", "martyr.L0")
P("martyr-magnesium-fresh-anodes", c, "Martyr", "Magnesium Fresh Anodes", "anodes.a0", "anodes.r1", "martyr.L1")
P("martyr-zinc-traditional-anodes", c, "Martyr", "Zinc Traditional Anodes", "anodes.a1", "anodes.r2")
P("martyr-outboard-anode-kits", c, "Martyr", "Outboard Anode Kits (for example CMY4060KITA)", "anodes.a2", "martyr.L2")
P("martyr-sterndrive-anode-kits", c, "Martyr", "Sterndrive Anode Kits (for example CMALPHAKITA)", "anodes.a3")
P("martyr-streamlined-shaft-anodes", c, "Martyr", "Streamlined Shaft Anodes (CMX series)", "anodes.a4")
P("martyr-hull-rudder-and-trim-tab-anodes", c, "Martyr", "Diver's Dream Hull, CMR Rudder and Trim Tab Anodes", "anodes.a5")
P("performance-metals-c1000a-shaft-anode", c, "Performance Metals", "C1000A Streamlined Shaft Anode", "anodes.r3")
P("sea-shield-sl-1000-alu-shaft-anode", c, "Sea Shield Marine", "SL-1000-ALU Streamline Shaft Anode", "anodes.r4")
P("sea-shield-sl-1000-shaft-anode", c, "Sea Shield Marine", "SL-1000 Streamline Shaft Anode", "anodes.r5")

c = "steering-and-controls"
P("ez-steer-universal-system", c, "EZ-Steer", "Universal System", "cmp-group.L3", nodesc=True, models=[])
P("trollmaster-pro-angler-wireless", c, "Trollmaster", "PRO Angler Wireless", "cmp-group.L3", nodesc=True, models=[])
P("intellisteer-wireless-steering", c, "Intellisteer", "Wireless Steering", "cmp-group.L3", nodesc=True, models=[])
P("octopus-autopilot-drive-system", c, "Octopus", "Autopilot drive system", "cmp-group.L3", nodesc=True, models=[])

P("recmar-marine-engine-spare-parts", "engine-parts", "Recmar", "Marine engine spare parts", "recmar.L0", "recmar.L1",
  line_spec={"recmar.L1": "Engines covered"})

# ---------------------------------------------------------------- Pumps and plumbing
c = "bilge-pumps"
P("rule-27sa-automatic-bilge-pump-1100-gph", c, "Rule", "Automatic Bilge Pump, 1100 GPH (27SA)", "bilge.p", "bilge.r0", "rule.L1")
P("rule-20sa-automatic-bilge-pump-800-gph", c, "Rule", "Automatic Bilge Pump, 800 GPH (20SA)", "bilge.a0", "bilge.r1")
P("rule-25sa-automatic-bilge-pump", c, "Rule", "Automatic Bilge Pump (25SA)", "bilge.r2")
P("rule-lopro-lp900s-bilge-pump", c, "Rule", "LoPro LP900S Bilge Pump", "bilge.a1")
P("rule-mate-rm1500a-rm2000a", c, "Rule", "Rule-Mate RM1500A and RM2000A", "bilge.a2")
P("rule-53s-automatic-bilge-pump-2000-gph", c, "Rule", "Automatic Bilge Pump, 2000 GPH (53S)", "bilge.a3")
P("rule-3700-gph-standard-bilge-pump", c, "Rule", "3700 GPH Standard Bilge Pump (13A, 14A) with Super Switch 37A", "bilge.a4", "rule.L2")
P("rule-standard-bilge-pump-500-to-1100-gph", c, "Rule", "Standard Bilge Pump, 500 to 1100 GPH (25DA, 20DA, 27DA)", "bilge.a5")
P("rule-db412-dry-bilge-pump", c, "Rule", "Dry Bilge Pump DB412", "bilge.a6", "rule.L0")
P("rule-bilge-pump-float-switches", c, "Rule", "Bilge Pump Float Switches", "rule.L3")
P("johnson-pump-ultima-bilge-1250-gph", c, "Johnson Pump", "Ultima Bilge 1250 GPH", "bilge.r3")
P("johnson-pump-ultima-bilge-1000-gph", c, "Johnson Pump", "Ultima Bilge 1000 GPH", "bilge.r4")
P("seaflo-11-series-1100-gph", c, "SEAFLO", "11 Series 1100 GPH (SFBP1-G1100-11)", "bilge.r5")
P("seaflo-11-series-750-gph", c, "SEAFLO", "11 Series 750 GPH (SFBP1-G750-11)", "bilge.r6")

c = "livewell-pumps"
P("rule-livewell-pump-series-601-603-605", c, "Rule", "Livewell Pump Series (601, 603 and 605)", "live.p", "live.r0", "rule.L5")
P("rule-601-livewell-pump-500-gph", c, "Rule", "601C / 601STC / 601FC Livewell Pump (500 GPH)", "live.a1", "live.r1")
P("rule-605-livewell-pump-1100-gph", c, "Rule", "605C / 605STC / 605FC Livewell Pump (1100 GPH)", "live.a3", "live.r2")
P("rule-209b-livewell-baitwell-pump-1600-gph", c, "Rule", "209B and 209FDP 1600 GPH Livewell/Baitwell Pump", "live.a4", "live.r3")
P("rule-202k-portable-aerator-kit", c, "Rule", "202K Portable Aerator Kit", "live.a6")
P("johnson-pump-aqua-o2-800-gph", c, "Johnson Pump", "Aqua O2 800 GPH (10-13643-01)", "live.r4")
P("attwood-tsunami-mk2-t800-aerator", c, "Attwood", "Tsunami Mk2 T800 Aerator", "live.r5")

c = "washdown-pumps"
P("jabsco-hotshot-hd4-washdown-kit", c, "Jabsco", "HotShot HD4 Washdown Kit (Q401J-118N-4A)", "live.a0", "live.r6")
P("jabsco-hotshot-3-washdown-pump", c, "Jabsco", "HotShot 3 Washdown Pump (32305-5012-3A)", "live.a2", "live.r7")
P("jabsco-hotshot-hd5-washdown-kit", c, "Jabsco", "HotShot HD5 Washdown Kit (P501J-119N-4A)", "live.r8")
P("jabsco-hotshot-hd6-washdown-kit", c, "Jabsco", "HotShot HD6 Washdown Kit (P601J-219N-4A)", "live.a5", "live.r9")
P("shurflo-pro-blaster-ii-deluxe-4-0", c, "Shurflo", "Pro Blaster II Deluxe 4.0 (4248-153-E09)", "live.r10")
P("shurflo-pro-blaster-ii-ultimate-5-0", c, "Shurflo", "Pro Blaster II Ultimate 5.0 (4258-153-E09)", "live.r11")

c = "marine-toilets"
P("jabsco-quiet-flush-e2-electric-toilet", c, "Jabsco", "Quiet Flush E2 Electric Marine Toilet", "toilet.p", "toilet.r0", "jabsco.L1")
P("jabsco-twist-n-lock-manual-toilet", c, "Jabsco", "Twist 'n' Lock Manual Toilet", "toilet.a0", "toilet.r1")
P("jabsco-lite-flush-electric-toilet", c, "Jabsco", "Lite Flush Electric Toilet (58500 series)", "toilet.a1", "toilet.r2")
P("jabsco-deluxe-flush-electric-toilet", c, "Jabsco", "Deluxe Flush Electric Toilet (58XX0 series)", "toilet.a2", "toilet.r3")
P("jabsco-37010-electric-toilet", c, "Jabsco", "Electric Marine Toilet (37010 series)", "toilet.a3", "toilet.r4")
P("raritan-seaera-toilet", c, "Raritan", "SeaEra (integral intake model)", "toilet.r5")
P("raritan-phii-toilet", c, "Raritan", "PHII marine toilet", "toilet.r6")
P("dometic-8100-series-masterflush", c, "Dometic", "8100 Series MasterFlush", "toilet.r7")
P("thetford-tecma-silence-plus-2g", c, "Thetford", "Tecma Silence Plus 2G", "toilet.r8")

c = "utility-pumps"
P("jabsco-flexible-impeller-pumps", c, "Jabsco", "Flexible impeller pumps (28, 305 and 53010 series)", "jabsco.L0")
P("jabsco-diaphragm-and-motor-pump-units", c, "Jabsco", "Diaphragm and motor-driven pump units", "jabsco.L2")
P("rule-evacuator-utility-pump", c, "Rule", "Evacuator utility pump", "rule.L4")

P("perko-seacocks-thru-hulls-and-strainers", "plumbing-parts", "Perko", "Seacocks, thru-hulls, strainers and valves", "perko.L5")
P("perko-fuel-system-components", "plumbing-parts", "Perko", "Fuel system components", "perko.L4")

P("jabsco-35440-series-blowers", "blowers", "Jabsco", "35440 Series 3 in Flange Mount Blowers", "jabsco.L3")

# ---------------------------------------------------------------- Safety and flotation
c = "life-jackets"
P("onyx-adult-general-purpose-4-pack", c, "Onyx", "Adult General Purpose Life Jacket 4-Pack with Throwable Foam Cushion", "lj.a0")
P("onyx-child-and-youth-general-purpose", c, "Onyx", "Child and Youth General Purpose Life Jackets", "lj.a8")
P("onyx-movevent-dynamic", c, "Onyx", "MoveVent Dynamic Life Jacket", "lj.a5", "onyx.L1")
P("onyx-air-span-breeze", c, "Onyx", "Air Span Breeze Life Jacket", "onyx.L1", nodesc=True, models=[])
P("onyx-throwable-cushions", c, "Onyx", "Throwable cushions", "onyx.L3")
P("kent-type-i-adult-universal-vest", c, "Kent", "Type I Adult Universal Vest Style Life Jacket", "lj.a2")
P("kent-universal-vest", c, "Kent", "Universal Vest (1500)", "lj.a9", "kent.L3")
P("kent-mesh-deluxe-vest", c, "Kent", "Mesh Deluxe Vest (1508)", "kent.L0")
P("full-throttle-rapid-dry-flex-back", c, "Full Throttle", "Rapid-Dry Flex-Back Life Jacket (men's and women's)", "lj.a6", "full-throttle.L0",
  models=["Men's Rapid-Dry Flex-Back Life Jacket", "Women's Rapid-Dry Flex-Back Life Jacket"])
P("full-throttle-infant-baby-safe", c, "Full Throttle", "Infant Baby-Safe Life Jacket", "lj.a7", "full-throttle.L1")
P("full-throttle-water-buddies-life-vest", c, "Full Throttle", "Water Buddies Life Vest", "full-throttle.L1",
  desc="Child life vest. Full Throttle lists the child size for kids from 33 to 55 lbs.", models=[])
P("full-throttle-little-dippers-life-jacket", c, "Full Throttle", "Little Dippers Life Jacket", "full-throttle.L1", nodesc=True, models=[])
P("bombora-gear-life-vests", c, "Bombora Gear", "Life vests", "ritchie.L1")

c = "inflatable-pfds"
P("onyx-a-m-24-all-clear-inflatable", c, "Onyx", "A/M-24 All Clear Automatic/Manual Inflatable Life Jacket (1322)", "lj.p", "lj.r0", "onyx.L0")
P("onyx-a-m-24-inflatable", c, "Onyx", "A/M-24 Automatic/Manual Inflatable Life Jacket (1320)", "lj.r1")
P("onyx-impulse-a-m-33-all-clear-inflatable", c, "Onyx", "Impulse A/M-33 All Clear Automatic/Manual Inflatable Life Jacket (1328)", "lj.a1", "lj.r2")
P("onyx-m-24-essential-manual-inflatable", c, "Onyx", "M-24 Essential Manual Inflatable Life Jacket", "lj.a3")
P("onyx-m-16-manual-inflatable-belt-pack", c, "Onyx", "M-16 Manual Inflatable Belt Pack", "lj.a4")
P("onyx-rearming-kits", c, "Onyx", "Rearming kits", "onyx.L2")
P("kent-a-m-33-all-clear-inflatable", c, "Kent", "A/M-33 All Clear Automatic/Manual Inflatable (132802)", "lj.r3")
P("kent-a-33-all-clear-inflatable-work-vest", c, "Kent", "A-33 All Clear Automatic Inflatable Work Vest (1344)", "kent.L1")
P("kent-a-m-24-inflatable", c, "Kent", "A/M-24 Automatic/Manual Inflatable Life Jacket", "kent.L2")
P("mustang-survival-mit-100-convertible", c, "Mustang Survival", "MIT 100 Convertible A/M (MD2030)", "lj.r4")
P("bluestorm-cirrus-26", c, "Bluestorm", "Cirrus 26", "lj.r5")
P("spinlock-deckvest-lite-uscg", c, "Spinlock", "Deckvest LITE USCG", "lj.r6")

c = "life-rafts"
P("superior-halo-liferaft", c, "Superior Life-Saving", "HALO Liferaft", "superior-life-saving.L0")
P("superior-halo-plus-liferaft", c, "Superior Life-Saving", "HALO+ Liferaft", "superior-life-saving.L1")
P("superior-coastal-surge-liferaft", c, "Superior Life-Saving", "Coastal Surge Liferaft", "superior-life-saving.L2")
P("superior-offshore-stream-liferaft", c, "Superior Life-Saving", "Offshore Stream Liferaft", "superior-life-saving.L3")
P("superior-wave-breaker-iso-liferaft", c, "Superior Life-Saving", "Wave Breaker ISO Liferaft", "superior-life-saving.L4")
P("superior-wave-racer-iso-liferaft", c, "Superior Life-Saving", "Wave Racer ISO Liferaft", "superior-life-saving.L5")
P("kent-immersion-suits", c, "Kent", "Immersion suits", "kent.L4")

P("full-throttle-enforcer-2-rider-towable", "towables", "Full Throttle", "Enforcer 2-Rider Towable Tube", "full-throttle.L2",
  desc="Two-rider towable tube for water sports.", models=[])

# ---------------------------------------------------------------- Docking, mooring and anchoring
c = "fenders"
P("polyform-f-series-fenders", c, "Polyform", "F-Series Fenders", "fenders.p", "fenders.r0", "polyform.L0")
P("polyform-g-series-fenders", c, "Polyform", "G-Series Fenders", "fenders.a0", "fenders.r3", "polyform.L1")
P("polyform-nf-series-fenders", c, "Polyform", "NF-Series Fenders", "fenders.a1", "fenders.r1", "polyform.L3")
P("polyform-htm-series-fenders", c, "Polyform", "HTM-Series Fenders", "fenders.a2", "fenders.r2", "polyform.L2")
P("polyform-a-series-buoys", c, "Polyform", "A-Series Buoys", "fenders.a3", "polyform.L4")
P("polyform-ld-series-low-drag-buoys", c, "Polyform", "LD-Series Low-Drag Buoys", "polyform.L5")
P("polyform-elite-fender-covers", c, "Polyform", "Elite Fender Covers", "polyform.L6")
P("taylor-made-super-gard-fender", c, "Taylor Made", "Super Gard Fender 8-1/2 x 26", "fenders.r4")
P("taylor-made-big-b-fender", c, "Taylor Made", "Big B Fender 8 x 20", "fenders.r5")
P("extreme-max-boattector-fender", c, "Extreme Max", "BoatTector Fender 8.5 x 27 (3006.7291)", "fenders.r6")
P("dock-edge-fenders-buoys-and-covers", c, "Dock Edge+", "Dolphin fenders, buoys and FenderLuxe covers", "dock-edge.L4")

c = "dock-bumpers"
P("dock-edge-pvc-edge-bumpers", c, "Dock Edge+", "PVC edge bumpers", "dock-edge.L0")
P("dock-edge-dockushion", c, "Dock Edge+", "DocKushion dock protection", "dock-edge.L1")
P("dock-edge-mooring-whips", c, "Dock Edge+", "Fiberglass mooring whips", "dock-edge.L2")
P("dock-edge-solar-dock-and-deck-lights", c, "Dock Edge+", "Solar dock and deck lights", "dock-edge.L3")

c = "anchors"
P("rocna-mk-ii-anchor", c, "Rocna", "Mk II anchor", "cmp-group.L1", nodesc=True, models=[])
P("titan-windlass-chain", c, "Titan Marine Products", "Steel and stainless steel windlass chain", "titan.L0")
P("titan-anchor-rodes", c, "Titan Marine Products", "Anchor rodes", "titan.L1")
P("titan-marine-shackles", c, "Titan Marine Products", "Marine shackles", "titan.L2")

# ---------------------------------------------------------------- Cleaning, polishing and coatings
c = "boat-soaps"
P("booyah-clean-boat-wash", c, "BOOYAH Clean", "Boat Wash", "cleaner.p", "cleaner.r0")
P("booyah-clean-wash-and-wax", c, "BOOYAH Clean", "Wash & Wax", "cleaner.a2", "cleaner.r1")
P("booyah-clean-cleaning-kit-quart-trio", c, "BOOYAH Clean", "Complete Boat Cleaning Kit, Quart Trio", "cleaner.a0", "booyah-clean.L2")
P("booyah-clean-cleaning-kit-gallon-trio", c, "BOOYAH Clean", "Complete Boat Cleaning Kit, Gallon Trio", "cleaner.a1", "booyah-clean.L2")
P("star-brite-direct-release-boat-wash", c, "Star brite", "Direct Release Boat Wash", "cleaner.r2")
P("star-brite-heavy-duty-boat-wash", c, "Star brite", "Heavy Duty Boat Wash Concentrate", "cleaner.r3")
P("better-boat-premium-boat-wash", c, "Better Boat", "Premium Boat Wash Soap Concentrate", "cleaner.r4")

c = "boat-cleaners"
P("booyah-clean-non-acid-hull-cleaner", c, "BOOYAH Clean", "Non-Acid Instant Hull Cleaner", "cleaner.a3", "booyah-clean.L0")
P("booyah-clean-deck-cleaner", c, "BOOYAH Clean", "Deck Cleaner", "cleaner.a4", "booyah-clean.L1")
P("booyah-clean-mold-mildew-stain-remover", c, "BOOYAH Clean", "Instant Mold/Mildew Stain Remover", "cleaner.a5")
P("booyah-clean-salt-remover-and-protectant", c, "BOOYAH Clean", "Instant Salt Remover & Protectant (concentrate)", "cleaner.a6")
P("booyah-clean-heavy-duty-bilge-cleaner", c, "BOOYAH Clean", "Heavy-Duty Bilge Cleaner", "cleaner.a7")
P("booyah-clean-pontoon-cleaner-and-brightener", c, "BOOYAH Clean", "Aluminum Pontoon Cleaner & Brightener", "cleaner.a8")

c = "ceramic-coatings"
P("gtechniq-marine-ceramic-base", c, "Gtechniq", "Marine Ceramic Base", "ceramic.p", "ceramic.r0", "gtechniq.L0")
P("gtechniq-marine-ceramic-top", c, "Gtechniq", "Marine Ceramic Top", "ceramic.a0", "ceramic.r1", "gtechniq.L0")
P("gtechniq-marine-ceramic-fast-coat", c, "Gtechniq", "Marine Ceramic Fast Coat", "ceramic.a1", "ceramic.r2", "gtechniq.L1")
P("gtechniq-rinse-on-ceramic", c, "Gtechniq", "Rinse-On Ceramic", "ceramic.a2", "ceramic.r3", "gtechniq.L1")
P("gtechniq-marine-synthetic-deck-sealant", c, "Gtechniq", "Marine Synthetic Deck Sealant", "ceramic.a4")
P("rupes-marine-xp-700-and-xp-900", c, "RUPES", "MARINE XP-700 Nano Protection and XP-900 Polymer Spray Sealant", "polisher.a3", "rupes.L2")
P("gyeon-q2r-gelcoat", c, "Gyeon", "Q2R GelCoat", "ceramic.r4")
P("ceramic-pro-marine", c, "Ceramic Pro", "Ceramic Pro Marine", "ceramic.r5")
P("dr-beasleys-boat-coat-pro", c, "Dr. Beasley's", "Boat Coat Pro", "ceramic.r6")

c = "polishers-and-compounds"
P("rupes-bigfoot-lh19e-with-xc-100", c, "RUPES", "BigFoot LH19E Rotary Polisher with MARINE XC-100 Extra-Cut Compound", "polisher.p", "polisher.r0", "rupes.L1")
P("rupes-bigfoot-lhr15-mark-v-with-xc-300", c, "RUPES", "BigFoot LHR15 Mark V Dual-Action Polisher with MARINE XC-300 Fast-Cut Compound", "polisher.a0", "polisher.r2")
P("rupes-bigfoot-lhr21-mark-v-with-xf-500", c, "RUPES", "BigFoot LHR21 Mark V Dual-Action Polisher with MARINE XF-500 Fine Polish", "polisher.a1", "polisher.r1")
P("rupes-bigfoot-ibrid-hlr21-hlr15", c, "RUPES", "BigFoot iBrid HLR21 (150 mm) or HLR15 (125 mm) Dual-Action Polisher", "polisher.a2", "polisher.r3")
P("rupes-marine-sanding", c, "RUPES", "MARINE sanding products", "rupes.L0")
P("makita-9237c-polisher", c, "Makita", "9237C 7 in Polisher", "polisher.r4")
P("flex-pe-14-2-150-rotary-polisher", c, "FLEX", "PE 14-2 150 Rotary Polisher (230 V version)", "polisher.r5")
P("gtechniq-marine-multi-stage-polish", c, "Gtechniq", "Marine Multi-Stage Polish", "ceramic.a3")
P("flitz-liquid-metal-polish", c, "Flitz", "Liquid Metal Polish", "flitz.L0")

c = "marine-varnish"
P("epifanes-clear-varnish", c, "Epifanes", "Clear Varnish (Clear Gloss) with Extra UV Filter", "varnish.p", "varnish.r0", "epifanes.L0")
P("epifanes-woodfinish-gloss", c, "Epifanes", "Woodfinish Gloss", "varnish.a0")
P("epifanes-woodfinish-matte", c, "Epifanes", "Woodfinish Matte", "varnish.a1")
P("epifanes-rubbed-effect-varnish", c, "Epifanes", "Rubbed Effect Varnish", "varnish.a2")
P("epifanes-pp-varnish-extra", c, "Epifanes", "PP Varnish Extra", "varnish.a3", "varnish.r1")
P("epifanes-poly-urethane-clear", c, "Epifanes", "Poly-urethane Clear Gloss (or Satin)", "varnish.a4")
P("epifanes-yacht-paints", c, "Epifanes", "Yacht paints", "epifanes.L1", nodesc=True)
P("epifanes-primers-fillers-and-thinners", c, "Epifanes", "Primers, fillers and thinners", "epifanes.L2", nodesc=True)
P("epifanes-teak-maintenance-and-cleaning", c, "Epifanes", "Teak maintenance and cleaning products", "epifanes.L3", nodesc=True)
P("pettit-flagship-high-build-varnish-2015", c, "Pettit", "Flagship High Build Varnish 2015", "varnish.r2")
P("pettit-captains-varnish-1015", c, "Pettit", "Captain's Varnish 1015", "varnish.r3")
P("le-tonkinois-vernis", c, "Le Tonkinois", "Vernis", "varnish.r4")

c = "odor-control"
P("kanberra-gel", c, "Kanberra", "Tea Tree Air Purifier Gel", "kanberra.L0", models=[])
P("kanberra-all-natural-spray", c, "Kanberra", "All-Natural Tea Tree Odor Remover Spray", "kanberra.L1", models=[])
P("kanberra-multi-purpose-wipes", c, "Kanberra", "All-Natural Multi-Purpose Wipes (70 count)", "kanberra.L4", models=[])

# ---------------------------------------------------------------- Hardware and boatbuilding
P("hmg-innovative-series", "deck-hatches", "HMG", "Innovative series doors, storage and tackle centers", "hmg.L0")
P("hmg-jim-black-series", "deck-hatches", "HMG", "Jim Black series hatches, port lights and service doors", "hmg.L1")
P("hmg-hurricane-towers-and-tops", "t-tops-and-towers", "HMG", "Hurricane Towers & Tops", "hmg.L2",
  desc="Aluminum fabricated towers and tops for boats.")
P("south-wind-designs-rod-holder-flagpoles", "flagpoles-and-deck-accessories", "South Wind Designs", "Build-your-own rod-holder flagpoles", "south-wind-designs.L0")
P("south-wind-designs-hose-hammock", "flagpoles-and-deck-accessories", "South Wind Designs", "Hose Hammock", "south-wind-designs.L1")
P("edura-marine-panels", "boatbuilding-panels", "EDURA Marine", "Recycled-PET composite panels", "edura.L0")

# ---------------------------------------------------------------- Trailering and tools
c = "trailer-winches"
P("dutton-lainson-pulling-winches", c, "Dutton-Lainson", "DLC and DLx pulling winches", "dutton-lainson.L0")
P("dutton-lainson-strongarm-electric-winches", c, "Dutton-Lainson", "StrongArm electric winches", "dutton-lainson.L3")
P("dutton-lainson-tongue-jacks", c, "Dutton-Lainson", "Tongue jacks", "dutton-lainson.L1")
P("dutton-lainson-couplers", c, "Dutton-Lainson", "Couplers", "dutton-lainson.L2")

c = "hand-tools"
P("wera-kraftform-screwdrivers", c, "Wera", "Kraftform screwdrivers", "wera.L0")
P("wera-tool-check-plus-1", c, "Wera", "Tool-Check PLUS 1 tool set (39 pieces)", "wera.L1")
P("wera-zyklop-ratchets", c, "Wera", "Zyklop ratchets", "wera.L2")
P("wera-joker-wrenches", c, "Wera", "Joker wrenches", "wera.L3")
P("wera-torque-tools", c, "Wera", "Click Torque and Safe-Torque tools", "wera.L4")
P("wera-stainless-steel-screwdrivers", c, "Wera", "Stainless steel screwdrivers", "wera.L5")

# Product lines left out, with the reason (reported, not published).
EXCLUDED_LINES = {
    "abyss-battery.L0": "INFINITE Series: a collection page; its SEAL 36V 105Ah battery is listed on its own",
    "abyss-battery.L2": "Dual-purpose batteries: covered by the four ABYSS dual-purpose batteries listed one by one",
    "astel.L1": "QUASAR: underwater pool lights, not a boat product",
    "astel.L2": "METEOR N-series: nicheless pool lights, not a boat product",
    "boss-audio.L0": "BOSS marine collection: a collection page; the BOSS products are listed one by one",
    "cmp-group.L0": "Corrosion protection: this is Martyr Anodes, listed under Martyr",
    "cmp-group.L2": "Dock and boat accessories: an umbrella for Dock Edge+, Panther, Titan and sanitation; Dock Edge+ and Titan are listed",
    "flitz.L1": "Glass Cook Top Cleaner & Polish: a kitchen product, not a boat product",
    "flitz.L2": "Stainless Steel Appliance Kit: a kitchen product, not a boat product",
    "interactive-technologies.L1": "iCandy custom marine displays: no product details published to place it",
    "kanberra.L2": "Soaps: hand soaps, not a boat product",
    "kanberra.L3": "Laundry additive: not a boat product",
    "modus.L0": "Marine audio: a collection page; the Modus products are listed one by one",
    "modus.L1": "Car audio: not a boat product",
    "scanstrut.L4": "ATMOS air system: no product details published to place it",
    "south-wind-designs.L2": "Golf cart flagpoles: not a boat product",
}
