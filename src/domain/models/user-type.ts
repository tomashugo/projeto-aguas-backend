export enum UserType {
  ADMIN = "ADMIN",
  OPERATIONAL = "OPERATIONAL",
}

export type UserTypeString = keyof typeof UserType;
