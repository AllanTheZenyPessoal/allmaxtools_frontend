export interface AddressBase {
  cep: string;
  city: string;
  estate: string;
  adress: string;
  number: number;
  neighborhood: string;
  complement: string | null;
}

export interface Address extends AddressBase {
  id_address: number;
}
