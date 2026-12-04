export type DynamicFieldType = "text" | "email" | "number" | "textarea";

export interface ProductDynamicField {
  key: string;
  label: string;
  type: DynamicFieldType;
  required: boolean;
  placeholder?: string;
}
