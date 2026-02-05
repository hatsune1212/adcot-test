export type AdcotResponse<Data> = {
  code: number;
  data: Data | null;
  message: string | null;
};
