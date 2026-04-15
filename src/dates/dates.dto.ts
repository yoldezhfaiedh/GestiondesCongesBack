import { User } from "src/users/models/users.models";

export class CreateAppointmentDto {
    readonly start: Date;
    readonly end: Date;
    readonly title: string;
    user:User
  }
  