import { vehicleStatusKeys, vehicleTypeKeys, type VehicleStatus, type VehicleType } from "@hr/shared";
import { IsIn, IsInt, IsString, Max, MaxLength, Min } from "class-validator";

export class VehicleDto {
  @IsString() @MaxLength(10) plate: string;
  @IsIn(vehicleTypeKeys) type: VehicleType;
  @IsString() @MaxLength(60) brand: string;
  @IsString() @MaxLength(90) model: string;
  @IsInt() @Min(0) @Max(2100) year: number;
  @IsIn(vehicleStatusKeys) status: VehicleStatus;
  @IsString() @MaxLength(600) notes: string;
}
