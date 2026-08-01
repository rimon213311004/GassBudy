/**
 * Project portfolio, shared by the homepage section and /projects
 * so the two can't drift apart.
 */

export const PROJECT_TYPES = [
  { slug: "all", label: "All Projects" },
  { slug: "industries", label: "Industries" },
  { slug: "domestic", label: "Domestic" },
  { slug: "restaurants", label: "Restaurants" },
  { slug: "auto-gas-station", label: "Auto GAS Station" },
] as const;

export type ProjectTypeSlug = (typeof PROJECT_TYPES)[number]["slug"];

export type Project = {
  id: string;
  title: string;
  type: Exclude<ProjectTypeSlug, "all">;
  image: string;
  blurb: string;
  scope: string[];
};

export const PROJECTS: Project[] = [
  {
    id: "lpg-gas-reticulation-industry",
    title: "LPG Gas Reticulation System for Industry",
    type: "industries",
    image: "/projects/lpg-gas-reticulation.jpg",
    blurb: "Full reticulation design, load calculation and safety-compliant installation.",
    scope: [
      "Site survey and load assessment",
      "Reticulation design with AutoCAD piping layout",
      "Tank and vaporizer sizing",
      "Leak and pressure testing before handover",
    ],
  },
  {
    id: "lpg-gas-project-industry",
    title: "LPG Gas Project for Industry",
    type: "industries",
    image: "/projects/lpg-gas-project.jpg",
    blurb: "Tank and vaporizer selection with complete AutoCAD piping layout.",
    scope: [
      "Bulk storage tank installation",
      "Electric vaporizer with control panel",
      "First and second stage pressure reduction",
      "Commissioning and operator training",
    ],
  },
  {
    id: "gas-industry-factory",
    title: "Gas Industry Factory",
    type: "industries",
    image: "/projects/gas-industry-factory.jpg",
    blurb: "Turnkey industrial LPG system, commissioning and handover.",
    scope: [
      "Turnkey design and build",
      "Gas detection and alarm system",
      "Safety compliance documentation",
      "Ongoing maintenance contract",
    ],
  },
  {
    id: "reticulation-lpg-domestic",
    title: "Reticulation System of LPG for Domestic Use",
    type: "domestic",
    image: "/projects/reticulation-lpg-domestic.jpg",
    blurb: "Apartment reticulation meeting national and international safety standards.",
    scope: [
      "Multi-storey apartment reticulation",
      "Individual metering per unit",
      "Domestic second stage regulators",
      "Safety inspection and certification",
    ],
  },
  {
    id: "garments-fuel-energy",
    title: "Garments Fuel Energy for Industrial Use",
    type: "industries",
    image: "/projects/garments-fuel-energy.jpg",
    blurb: "High-capacity fuel energy system for a garments manufacturing plant.",
    scope: [
      "High-volume continuous supply design",
      "Redundant vaporizer configuration",
      "Boiler and generator feed lines",
      "24/7 monitoring and support",
    ],
  },
  {
    id: "auto-gas-station",
    title: "Auto GAS Station Project",
    type: "auto-gas-station",
    image: "/projects/auto-gas-station.jpg",
    blurb: "Dispenser, storage and safety systems for a vehicle refuelling station.",
    scope: [
      "Underground storage tank installation",
      "Dispenser supply and calibration",
      "Emergency shut-off systems",
      "Licensing and approval support",
    ],
  },
];

export function filterProjects(type: string | undefined) {
  if (!type || type === "all") return PROJECTS;
  return PROJECTS.filter((p) => p.type === type);
}

export function projectTypeLabel(slug: string | undefined) {
  return PROJECT_TYPES.find((t) => t.slug === slug)?.label ?? "All Projects";
}
