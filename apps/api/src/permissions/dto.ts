import { areaKeys, type Area } from "@hr/shared";
import { ArrayMaxSize, IsArray, IsIn } from "class-validator";

export class PermissionsDto {
  @IsArray() @ArrayMaxSize(20) @IsIn(areaKeys, { each: true }) marketing: Area[];
  @IsArray() @ArrayMaxSize(20) @IsIn(areaKeys, { each: true }) operacao: Area[];
  @IsArray() @ArrayMaxSize(20) @IsIn(areaKeys, { each: true }) colaborador: Area[];
}
