// components/PhoneInput.tsx
import { PatternFormat } from "react-number-format";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle } from "lucide-react";
import { type Control, Controller, type FieldError } from "react-hook-form";

interface PhoneInputProps {
  control: Control<any>;
  name: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  error?: FieldError;
  disabled?: boolean;
}

/**
 * Telefon input komponenti
 * +998 avtomatik qo'shiladi va foydalanuvchi faqat raqamlarni kiritadi
 */
export default function PhoneInput({
  control,
  name,
  label = "Telefon raqam",
  placeholder = "+998 __ ___ __ __",
  required = false,
  error,
  disabled = false,
}: PhoneInputProps) {
  return (
    <div>
      {label && (
        <Label
          htmlFor={name}
          className="text-sm font-medium text-gray-700 block mb-2"
        >
          {label}
          {required && <span className="text-red-500"> *</span>}
        </Label>
      )}
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <PatternFormat
            {...field}
            format="+998 ## ### ## ##"
            mask="_"
            allowEmptyFormatting
            value={field.value}
            onValueChange={(values) => {
              field.onChange(values.formattedValue);
            }}
            customInput={Input}
            id={name}
            type="text"
            placeholder={placeholder}
            disabled={disabled}
          />
        )}
      />
      {error && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <AlertCircle size={12} />
          {error.message}
        </p>
      )}
    </div>
  );
}

/**
 * Telefon raqamni tozalash (backend uchun)
 * Input: "+998 91 234 56 78" 
 * Output: "998912345678"
 * 
 * @param phone - Formatlangan telefon raqam
 * @returns Tozalangan telefon raqam (faqat raqamlar)
 */
export function cleanPhoneNumber(phone: string): string {
  if (!phone) return "";
  // Barcha bo'sh joylar va + belgisini olib tashlaymiz
  return phone.replace(/\s/g, "").replace(/\+/g, "");
}

/**
 * Telefon raqamni formatlash (ko'rsatish uchun)
 * Input: "998912345678"
 * Output: "+998 91 234 56 78"
 * 
 * @param phone - Tozalangan telefon raqam
 * @returns Formatlangan telefon raqam
 */
export function formatPhoneNumber(phone: string): string {
  if (!phone) return "";
  
  // Agar +998 bilan boshlansa, uni olib tashlaymiz
  const cleaned = phone.replace(/^\+?998/, "");
  
  // Faqat raqamlarni qoldiramiz
  const numbers = cleaned.replace(/\D/g, "");
  
  // Formatlash
  if (numbers.length >= 9) {
    return `+998 ${numbers.slice(0, 2)} ${numbers.slice(2, 5)} ${numbers.slice(5, 7)} ${numbers.slice(7, 9)}`;
  }
  
  return `+998 ${numbers}`;
}