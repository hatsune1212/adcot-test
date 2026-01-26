// "use client";

// import { useState } from "react";
// import ReactDatePicker, { registerLocale } from "react-datepicker";
// import { ja } from "date-fns/locale";
// import styles from "./CustomDatePicker.module.css";

// import "react-datepicker/dist/react-datepicker.css";

// registerLocale("ja", ja);

// type Props = {
//   isOpen: boolean;
//   initialDate?: Date | null;
//   onSelect: (formatted: string) => void;
//   onClose: () => void;
// };

// export default function CustomDatePicker({
//   isOpen,
//   initialDate = null,
//   onSelect,
//   onClose,
// }: Props) {
//   const [selectedDate, setSelectedDate] = useState<Date | null>(initialDate);

//   if (!isOpen) {
//     return null;
//   }

//   const handleChange = (date: Date | null) => {
//     if (!date) return;
//     setSelectedDate(date);

//     const formatter = new Intl.DateTimeFormat("ja-JP", {
//       month: "numeric",
//       day: "numeric",
//     });
//     const formatted = formatter.format(date);

//     onSelect(formatted);
//     onClose();
//   };

//   const handleOverlayClick = () => {
//     onClose();
//   };

//   const handleDialogClick = (event: React.MouseEvent<HTMLDivElement>) => {
//     event.stopPropagation();
//   };

//   return (
//     <div className={styles.overlay} onClick={handleOverlayClick}>
//       <div className={styles.dialog} onClick={handleDialogClick}>
//         <ReactDatePicker
//           inline
//           selected={selectedDate ?? new Date()}
//           onChange={handleChange}
//           locale="ja"
//           dateFormatCalendar="yyyy年M月"
//           calendarClassName={styles.calendar}
//         />
//       </div>
//     </div>
//   );
// }


