/* Frota: caminhões, carretas e veículos de apoio. */
export const vehicleTypes = {
  cavalo: "Cavalo mecânico",
  truck: "Caminhão truck",
  toco: "Caminhão toco",
  utilitario: "Utilitário",
  carreta_bau: "Carreta baú",
  carreta_aberta: "Carreta aberta",
  carreta_sider: "Carreta sider",
  porta_conteiner: "Carreta porta-contêiner",
} as const;
export type VehicleType = keyof typeof vehicleTypes;
export const vehicleTypeKeys = Object.keys(vehicleTypes) as VehicleType[];

const trailerTypes: VehicleType[] = ["carreta_bau", "carreta_aberta", "carreta_sider", "porta_conteiner"];
export const isTrailer = (type: VehicleType) => trailerTypes.includes(type);

export const vehicleStatuses = { disponivel: "Disponível", em_viagem: "Em viagem", manutencao: "Em manutenção", inativo: "Inativo" } as const;
export type VehicleStatus = keyof typeof vehicleStatuses;
export const vehicleStatusKeys = Object.keys(vehicleStatuses) as VehicleStatus[];

export const normalizePlate = (input: string) => input.toUpperCase().replace(/[\s-]/g, "");
/** Padrão antigo (ABC1234) ou Mercosul (ABC1D23). */
export const isValidPlate = (input: string) => /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizePlate(input));
/** Placa antiga ganha o hífen; a Mercosul é escrita junta. */
export const formatPlate = (plate: string) => (/^[A-Z]{3}\d{4}$/.test(plate) ? `${plate.slice(0, 3)}-${plate.slice(3)}` : plate);

export type VehicleInput = {
  plate: string;
  type: VehicleType;
  brand: string;
  model: string;
  /** 0 = não informado */
  year: number;
  status: VehicleStatus;
  notes: string;
};

export type Vehicle = VehicleInput & { id: number; updatedAt: string; updatedBy: string };
