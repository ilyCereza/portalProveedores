export interface ProviderSae {
  CLAVE: string;
  STATUS: string;
  NOMBRE: string;
  RFC: string;
}

export interface Provider{
  id: number,
  id_sae: string | null,
  company: string | null,
  verified: boolean
}

export interface User{
  id: number,
  email: string,
  providers: Provider | null
}

export interface PurchaseOrder{
  CVE_CLPV: string,
  CVE_DOC: string,
  FECHA_PAG: string | null,
  FECHA_REC: string | null,
  STATUS: string,
  SU_REFER: string,
  CAN_TOT: number,
  NUM_PAR: number,
  CVE_ART: string,
  CANT: number,
  DESCR: string,
  Products: Product[] | null
}

export interface Product{
  CANT: number,
  COST: number,
  DESCR: string
}

// export interface ProviderSae {
//   CLAVE: string;
//   STATUS: string;
//   NOMBRE: string;
//   RFC: string;
//   CALLE: string;
//   NUMINT: string | null;
//   NUMEXT: string;
//   CRUZAMIENTOS: string | null;
//   CRUZAMIENTOS2: string | null;
//   COLONIA: string;
//   CODIGO: string;
//   LOCALIDAD: string;
//   MUNICIPIO: string;
//   ESTADO: string;
//   CVE_PAIS: string;
//   NACIONALIDAD: string;
//   TELEFONO: string | null;
//   CLASIFIC: string;
//   FAX: string | null;
//   PAG_WEB: string | null;
//   CURP: string | null;
//   CVE_ZONA: string;
//   CON_CREDITO: string;
//   DIASCRED: number;
//   LIMCRED: number;
//   CVE_BITA: string | null;
//   ULT_PAGOD: string;
//   ULT_PAGOM: number;
//   ULT_PAGOF: string;
//   ULT_COMPD: string;
//   ULT_COMPM: number;
//   ULT_COMPF: string;
//   SALDO: number;
//   VENTAS: number;
//   DESCUENTO: string | null;
//   TIP_TERCERO: number;
//   TIP_OPERA: number;
//   CVE_OBS: number;
//   CUENTA_CONTABLE: string;
//   FORMA_PAGO: number;
//   BENEFICIARIO: string;
//   TITULAR_CUENTA: string;
//   BANCO: string;
//   SUCURSAL_BANCO: string;
//   CUENTA_BANCO: string;
//   CLABE: string;
//   DESC_OTROS: string | null;
//   IMPRIR: string;
//   MAIL: string;
//   NIVELSEC: string | null;
//   ENVIOSILEN: string;
//   EMAILPRED: string | null;
//   MODELO: string | null;
//   LAT: number;
//   LON: number;
//   VAL_RFC: number;
//   REG_FISC: string | null;
// }