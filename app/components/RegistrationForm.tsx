// "use client";

// import {
//   useEffect,
//   useRef,
//   useState,
//   type ChangeEvent,
//   type FormEvent,
// } from "react";
// import Link from "next/link";
// import Image from "next/image";
// import {
//   ArrowLeft,
//   ArrowRight,
//   AtSign,
//   CalendarDays,
//   Camera,
//   Check,
//   CreditCard,
//   LockKeyhole,
//   Mail,
//   ShieldCheck,
//   Trash2,
//   UserRound,
// } from "lucide-react";
// import { createClient } from "@/lib/supabase/client";

// const months = [
//   "January",
//   "February",
//   "March",
//   "April",
//   "May",
//   "June",
//   "July",
//   "August",
//   "September",
//   "October",
//   "November",
//   "December",
// ];

// const stages = [
//   {
//     title: "Basic info",
//     heading: "Basic information",
//     description: "Let's get to know you.",
//     Icon: UserRound,
//   },
//   {
//     title: "Contact",
//     heading: "Contact details",
//     description: "How can we reach you?",
//     Icon: Mail,
//   },
//   {
//     title: "Account",
//     heading: "Create your account",
//     description: "Choose your login details.",
//     Icon: LockKeyhole,
//   },
//   {
//     title: "Payment",
//     heading: "Buy your ticket",
//     description: "Review your details and continue to Paystack.",
//     Icon: CreditCard,
//   },
// ];

// type FormValues = {
//   fullName: string;
//   sex: string;
//   month: string;
//   day: string;
//   email: string;
//   whatsapp: string;
//   instagram: string;
//   nickname: string;
//   password: string;
//   confirmPassword: string;
// };

// const initialValues: FormValues = {
//   fullName: "",
//   sex: "",
//   month: "",
//   day: "",
//   email: "",
//   whatsapp: "",
//   instagram: "",
//   nickname: "",
//   password: "",
//   confirmPassword: "",
// };

// const inputClass =
//   "mt-2 block w-full rounded-xl border border-[#d8d8d8] " +
//   "bg-white px-4 py-3.5 text-[15px] text-[#161616] " +
//   "outline-none transition placeholder:text-[#999] " +
//   "focus:border-[#FF0000] focus:ring-2 focus:ring-red-500/10 " +
//   "disabled:bg-gray-100";

// const labelClass =
//   "block text-[13px] font-bold text-[#303030]";

// const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

// const supportedImageTypes = [
//   "image/jpeg",
//   "image/png",
//   "image/webp",
// ];

// function getMaxDay(month: string): number {
//   if (month === "February") return 29;

//   if (
//     ["April", "June", "September", "November"].includes(
//       month
//     )
//   ) {
//     return 30;
//   }

//   return 31;
// }

// function getStepError(
//   step: number,
//   values: FormValues
// ): string | null {
//   if (step === 0) {
//     if (values.fullName.trim().length < 2) {
//       return "Please enter your full name.";
//     }

//     if (!values.sex) {
//       return "Please select your sex.";
//     }

//     if (!months.includes(values.month)) {
//       return "Please select your birth month.";
//     }

//     const day = Number(values.day);

//     if (
//       !values.day ||
//       !Number.isInteger(day) ||
//       day < 1 ||
//       day > getMaxDay(values.month)
//     ) {
//       return "Please select a valid birth day.";
//     }
//   }

//   if (step === 1) {
//     const email = values.email.trim();

//     if (
//       !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
//       email.length > 254
//     ) {
//       return "Please enter a valid email address.";
//     }

//     const whatsapp = values.whatsapp.trim();
//     const digits = whatsapp.replace(/\D/g, "");

//     if (
//       !/^\+?[\d\s()-]+$/.test(whatsapp) ||
//       digits.length < 7 ||
//       digits.length > 15
//     ) {
//       return "Please enter a valid WhatsApp number.";
//     }
//   }

//   if (step === 2) {
//     if (
//       !/^[a-zA-Z0-9_.]{3,30}$/.test(
//         values.nickname.trim()
//       )
//     ) {
//       return (
//         "Nickname must contain 3–30 letters, " +
//         "numbers, underscores, or periods."
//       );
//     }

//     if (
//       values.password.length < 8 ||
//       values.password.length > 128
//     ) {
//       return "Password must contain 8–128 characters.";
//     }

//     if (
//       !values.confirmPassword ||
//       values.password !== values.confirmPassword
//     ) {
//       return "Your passwords must match.";
//     }
//   }

//   return null;
// }

// export default function RegistrationForm() {
//   const [step, setStep] = useState(0);
//   const [furthestStep, setFurthestStep] = useState(0);

//   const [values, setValues] =
//     useState<FormValues>(initialValues);

//   const [busy, setBusy] = useState(false);
//   const [accountCreated, setAccountCreated] =
//     useState(false);

//   const [error, setError] = useState("");
//   const [emailNotice, setEmailNotice] = useState("");
//   const [photoNotice, setPhotoNotice] = useState("");

//   const [photo, setPhoto] = useState<File | null>(null);
//   const [photoPreview, setPhotoPreview] =
//     useState<string | null>(null);

//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const formTopRef = useRef<HTMLDivElement>(null);

//   const maxDay = getMaxDay(values.month);
//   const currentStepError = getStepError(step, values);

//   const canContinue =
//     step < 3 &&
//     currentStepError === null &&
//     !busy;

//   // Create and release the local photo preview.
//   useEffect(() => {
//     if (!photo) {
//       setPhotoPreview(null);
//       return;
//     }

//     const url = URL.createObjectURL(photo);
//     setPhotoPreview(url);

//     return () => URL.revokeObjectURL(url);
//   }, [photo]);

//   function change(
//     field: keyof FormValues,
//     value: string
//   ) {
//     setValues((previous) => ({
//       ...previous,
//       [field]: value,
//       ...(field === "month" ? { day: "" } : {}),
//     }));

//     setError("");
//   }

//   function handlePhotoChange(
//     event: ChangeEvent<HTMLInputElement>
//   ) {
//     const selected = event.target.files?.[0];

//     if (!selected) return;

//     setPhotoNotice("");

//     if (!supportedImageTypes.includes(selected.type)) {
//       setPhotoNotice(
//         "Use a JPG, PNG, or WebP picture."
//       );
//       event.target.value = "";
//       return;
//     }

//     if (selected.size > MAX_PHOTO_SIZE) {
//       setPhotoNotice(
//         "Your picture must be smaller than 2 MB."
//       );
//       event.target.value = "";
//       return;
//     }

//     setPhoto(selected);
//     setError("");
//   }

//   function removePhoto() {
//     setPhoto(null);
//     setPhotoNotice("");

//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }
//   }

//   function scrollToForm() {
//     formTopRef.current?.scrollIntoView({
//       behavior: "smooth",
//       block: "start",
//     });
//   }

//   function goForward() {
//     if (!canContinue) return;

//     const next = step + 1;

//     setStep(next);
//     setFurthestStep((previous) =>
//       Math.max(previous, next)
//     );
//     setError("");
//     scrollToForm();
//   }

//   function goBack() {
//     if (busy || step === 0 || accountCreated) return;

//     setStep((previous) => previous - 1);
//     setError("");
//     scrollToForm();
//   }

//   function jumpToStep(target: number) {
//     if (
//       busy ||
//       accountCreated ||
//       target < 0 ||
//       target > furthestStep
//     ) {
//       return;
//     }

//     setStep(target);
//     setError("");
//     scrollToForm();
//   }

//   // =====================================
//   // OPTIONAL PROFILE PICTURE UPLOAD
//   // =====================================

//   async function uploadProfilePicture(userId: string) {
//     if (!photo) return;

//     const supabase = createClient();

//     const extension =
//       photo.type === "image/png"
//         ? "png"
//         : photo.type === "image/webp"
//         ? "webp"
//         : "jpg";

//     const imagePath =
//       `${userId}/avatar-${crypto.randomUUID()}.${extension}`;

//     const { error: uploadError } =
//       await supabase.storage
//         .from("profile-pictures")
//         .upload(imagePath, photo, {
//           contentType: photo.type,
//           cacheControl: "3600",
//           upsert: false,
//         });

//     if (uploadError) {
//       throw new Error(uploadError.message);
//     }

//     const { data: publicData } =
//       supabase.storage
//         .from("profile-pictures")
//         .getPublicUrl(imagePath);

//     // Save the public image URL in Auth metadata.
//     const { error: metadataError } =
//       await supabase.auth.updateUser({
//         data: {
//           avatar_url: publicData.publicUrl,
//           profile_picture_url: publicData.publicUrl,
//         },
//       });

//     if (metadataError) {
//       throw new Error(metadataError.message);
//     }
//   }

//   // =====================================
//   // REGISTRATION CONFIRMATION EMAIL
//   // =====================================

//   async function requestWelcomeEmail() {
//     try {
//       const response = await fetch(
//         "/api/registration/welcome",
//         {
//           method: "POST",
//           cache: "no-store",
//           credentials: "same-origin",
//           headers: {
//             "Content-Type": "application/json",
//           },
//         }
//       );

//       const result = await response
//         .json()
//         .catch(() => null);

//       if (!response.ok) {
//         const message =
//           typeof result?.error === "string"
//             ? result.error
//             : "Registration email service unavailable.";

//         console.error("Welcome email failed:", {
//           status: response.status,
//           message,
//         });

//         setEmailNotice(
//           "Your account was created, but we could " +
//           "not confirm that your registration email " +
//           "was sent. You can still complete payment."
//         );

//         return;
//       }

//       if (result?.alreadyRequested) {
//         setEmailNotice(
//           "Your registration email was already requested. " +
//           "Check your inbox and spam folder."
//         );
//       } else {
//         setEmailNotice(
//           "Your registration email has been requested. " +
//           "Check your inbox and spam folder."
//         );
//       }
//     } catch (cause) {
//       console.error(
//         "Welcome email request failed:",
//         cause
//       );

//       setEmailNotice(
//         "The registration email could not be requested. " +
//         "You can still continue to payment."
//       );
//     }
//   }

//   // =====================================
//   // PAYSTACK CHECKOUT
//   // =====================================

//   async function startPayment() {
//     const response = await fetch(
//       "/api/paystack/initialize",
//       {
//         method: "POST",
//         cache: "no-store",
//       }
//     );

//     const result = await response
//       .json()
//       .catch(() => null);

//     if (!response.ok) {
//       throw new Error(
//         typeof result?.error === "string"
//           ? result.error
//           : `Could not start Paystack (HTTP ${response.status}).`
//       );
//     }

//     if (
//       typeof result?.authorization_url !== "string"
//     ) {
//       throw new Error(
//         "Paystack did not return a checkout link."
//       );
//     }

//     const checkoutUrl = new URL(
//       result.authorization_url
//     );

//     const allowedHosts = [
//       "checkout.paystack.com",
//       "paystack.com",
//     ];

//     if (
//       checkoutUrl.protocol !== "https:" ||
//       !allowedHosts.includes(
//         checkoutUrl.hostname
//       ) ||
//       checkoutUrl.username ||
//       checkoutUrl.password
//     ) {
//       throw new Error(
//         "The payment server returned an invalid checkout link."
//       );
//     }

//     window.location.assign(checkoutUrl.toString());
//   }

//   // =====================================
//   // CREATE ACCOUNT AND PAY
//   // =====================================

//   async function handleSubmit(
//     event: FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     if (step < 3) {
//       goForward();
//       return;
//     }

//     if (busy) return;

//     if (!accountCreated) {
//       for (let index = 0; index < 3; index++) {
//         const validationError = getStepError(
//           index,
//           values
//         );

//         if (validationError) {
//           setStep(index);
//           setError(validationError);
//           scrollToForm();
//           return;
//         }
//       }
//     }

//     setBusy(true);
//     setError("");

//     try {
//       const supabase = createClient();

//       const enteredEmail =
//         values.email.trim().toLowerCase();

//       const {
//         data: userData,
//         error: userError,
//       } = await supabase.auth.getUser();

//       if (
//         userError &&
//         !userError.message
//           .toLowerCase()
//           .includes("session missing")
//       ) {
//         console.warn(
//           "Supabase session check:",
//           userError.message
//         );
//       }

//       const signedInUser = userData.user;

//       if (
//         signedInUser &&
//         signedInUser.email?.toLowerCase() !==
//           enteredEmail
//       ) {
//         throw new Error(
//           "Another account is already signed in. " +
//           "Log out before registering with a different email."
//         );
//       }

//       if (!signedInUser) {
//         if (accountCreated) {
//           throw new Error(
//             "Your account was already created. " +
//             "Please log in to continue payment."
//           );
//         }

//         const nickname =
//           values.nickname.trim().toLowerCase();

//         const {
//           data: signUpData,
//           error: signUpError,
//         } = await supabase.auth.signUp({
//           email: enteredEmail,
//           password: values.password,
//           options: {
//             data: {
//               // Keep username for existing database compatibility.
//               username: nickname,

//               // New display name for the guest.
//               nickname,

//               full_name: values.fullName.trim(),
//               whatsapp: values.whatsapp.trim(),
//               instagram: values.instagram.trim(),
//               sex: values.sex,
//               birth_month:
//                 months.indexOf(values.month) + 1,
//               birth_day: Number(values.day),
//             },
//           },
//         });

//         if (signUpError) {
//           throw new Error(signUpError.message);
//         }

//         if (!signUpData.user) {
//           throw new Error(
//             "Could not create your account. Please try again."
//           );
//         }

//         if (!signUpData.session) {
//           setAccountCreated(true);

//           throw new Error(
//             "Your account was created, but Supabase " +
//             "requires email confirmation before payment. " +
//             "Please check your email or Supabase settings."
//           );
//         }

//         setAccountCreated(true);

//         // Upload the picture only after account creation.
//         // A photo problem must not stop ticket payment.
//         if (photo) {
//           try {
//             await uploadProfilePicture(
//               signUpData.user.id
//             );

//             setPhotoNotice(
//               "Profile picture saved successfully."
//             );
//           } catch (photoError) {
//             console.error(
//               "Profile picture upload failed:",
//               photoError
//             );

//             setPhotoNotice(
//               "Your account was created, but your " +
//               "profile picture was not saved. " +
//               "You can still continue to payment."
//             );
//           }
//         }

//         // Verify the session before requesting email.
//         const {
//           data: confirmedSession,
//           error: confirmedSessionError,
//         } = await supabase.auth.getUser();

//         if (
//           confirmedSessionError ||
//           confirmedSession.user?.id !==
//             signUpData.user.id
//         ) {
//           console.warn(
//             "Welcome email session not ready:",
//             confirmedSessionError?.message ??
//               "User mismatch"
//           );

//           setEmailNotice(
//             "Your account is ready, but the registration " +
//             "email could not be requested in this session. " +
//             "You can still continue to payment."
//           );
//         } else {
//           await requestWelcomeEmail();
//         }
//       } else {
//         setAccountCreated(true);
//       }

//       await startPayment();
//     } catch (cause) {
//       const message =
//         cause instanceof Error
//           ? cause.message
//           : "Could not continue to payment.";

//       console.error(
//         "Registration/payment error:",
//         message
//       );

//       setError(message);
//       scrollToForm();
//     } finally {
//       setBusy(false);
//     }
//   }

//   return (
//     <div
//       ref={formTopRef}
//       className="scroll-mt-24"
//     >
//       {/* PROGRESS INDICATORS */}
//       <nav
//         aria-label="Registration progress"
//         className="mb-9"
//       >
//         <ol className="flex items-start justify-between gap-1 sm:gap-2">
//           {stages.map((stage, index) => {
//             const active = index === step;
//             const completed = index < step;
//             const available =
//               index <= furthestStep;

//             return (
//               <li
//                 key={stage.title}
//                 className="relative flex min-w-0 flex-1 flex-col items-center text-center"
//               >
//                 {index > 0 && (
//                   <span
//                     aria-hidden="true"
//                     className={`absolute right-1/2 top-5 h-[2px] w-full ${
//                       index <= step
//                         ? "bg-[#FF0000]"
//                         : "bg-[#e4e4e4]"
//                     }`}
//                   />
//                 )}

//                 <button
//                   type="button"
//                   disabled={!available || busy}
//                   onClick={() => jumpToStep(index)}
//                   aria-current={
//                     active ? "step" : undefined
//                   }
//                   aria-label={`Step ${index + 1}: ${stage.heading}`}
//                   className={`relative z-10 flex size-10 items-center justify-center rounded-full border-2 text-sm font-black transition sm:size-11 ${
//                     active
//                       ? "border-[#FF0000] bg-[#FF0000] text-white"
//                       : completed
//                       ? "border-[#FF0000] bg-white text-[#FF0000]"
//                       : "border-[#dedede] bg-white text-[#999]"
//                   } ${
//                     available && !busy
//                       ? "cursor-pointer"
//                       : "cursor-not-allowed"
//                   }`}
//                 >
//                   {completed ? (
//                     <Check
//                       size={19}
//                       strokeWidth={3}
//                     />
//                   ) : (
//                     String(index + 1).padStart(
//                       2,
//                       "0"
//                     )
//                   )}
//                 </button>

//                 <span
//                   className={`mt-2 text-[10px] font-extrabold leading-tight sm:text-xs ${
//                     active
//                       ? "text-[#111111]"
//                       : "text-[#8b8b8b]"
//                   }`}
//                 >
//                   {stage.title}
//                 </span>
//               </li>
//             );
//           })}
//         </ol>
//       </nav>

//       <form
//         onSubmit={handleSubmit}
//         noValidate
//       >
//         <div className="mb-6 border-b border-[#ececec] pb-5">
//           <p className="mb-2 text-[11px] font-black tracking-[.2em] text-[#FF0000]">
//             STEP {String(step + 1).padStart(2, "0")} OF 04
//           </p>

//           <h3 className="text-2xl font-black tracking-tight text-[#111111]">
//             {stages[step].heading}
//           </h3>

//           <p className="mt-1 text-sm text-[#777777]">
//             {stages[step].description}
//           </p>
//         </div>

//         {/* STEP 1: BASIC INFORMATION */}
//         {step === 0 && (
//           <section
//             aria-label="Basic information"
//             className="space-y-4"
//           >
//             {/* OPTIONAL PHOTO */}
//             <div className="rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-5">
//               <div className="flex items-center gap-4">
//                 <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-[#eeeeee] bg-white">
//                   {photoPreview ? (
//                     <Image
//                       src={photoPreview}
//                       alt="Profile picture preview"
//                       fill
//                       unoptimized
//                       sizes="80px"
//                       className="object-cover"
//                     />
//                   ) : (
//                     <div className="flex size-full items-center justify-center text-[#999999]">
//                       <UserRound size={35} />
//                     </div>
//                   )}
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <p className="text-sm font-extrabold text-[#111111]">
//                     Profile picture
//                     <span className="ml-2 font-normal text-[#888888]">
//                       (optional)
//                     </span>
//                   </p>

//                   <p className="mt-1 text-xs leading-5 text-[#777777]">
//                     JPG, PNG, or WebP. Maximum 2 MB.
//                   </p>

//                   <div className="mt-3 flex flex-wrap gap-2">
//                     <button
//                       type="button"
//                       onClick={() =>
//                         fileInputRef.current?.click()
//                       }
//                       className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-bold text-white"
//                     >
//                       <Camera size={15} />
//                       {photo
//                         ? "Change photo"
//                         : "Add photo"}
//                     </button>

//                     {photo && (
//                       <button
//                         type="button"
//                         onClick={removePhoto}
//                         className="inline-flex items-center gap-1 rounded-full border border-[#ddd] px-3 py-2 text-xs font-bold text-[#555]"
//                       >
//                         <Trash2 size={14} />
//                         Remove
//                       </button>
//                     )}
//                   </div>
//                 </div>
//               </div>

//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept="image/jpeg,image/png,image/webp"
//                 onChange={handlePhotoChange}
//                 className="hidden"
//                 aria-label="Upload optional profile picture"
//               />

//               {photoNotice && (
//                 <p
//                   role="status"
//                   className="mt-3 text-xs leading-5 text-[#555555]"
//                 >
//                   {photoNotice}
//                 </p>
//               )}
//             </div>

//             <label className={labelClass}>
//               Full name{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="text"
//                 autoComplete="name"
//                 required
//                 minLength={2}
//                 maxLength={120}
//                 placeholder="Your full name"
//                 value={values.fullName}
//                 onChange={(e) =>
//                   change(
//                     "fullName",
//                     e.target.value
//                   )
//                 }
//               />
//             </label>

//             <label className={labelClass}>
//               Sex{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <select
//                 className={inputClass}
//                 required
//                 value={values.sex}
//                 onChange={(e) =>
//                   change("sex", e.target.value)
//                 }
//               >
//                 <option value="">
//                   Select
//                 </option>
//                 <option value="female">
//                   Female
//                 </option>
//                 <option value="male">
//                   Male
//                 </option>
//                 <option value="prefer-not">
//                   Prefer not to say
//                 </option>
//               </select>
//             </label>

//             <div>
//               <p className={labelClass}>
//                 Birthday — month and day only{" "}
//                 <span className="text-[#FF0000]">
//                   *
//                 </span>
//               </p>

//               <div className="grid grid-cols-2 gap-3 sm:gap-4">
//                 <select
//                   className={inputClass}
//                   aria-label="Birth month"
//                   required
//                   value={values.month}
//                   onChange={(e) =>
//                     change(
//                       "month",
//                       e.target.value
//                     )
//                   }
//                 >
//                   <option value="">
//                     Month
//                   </option>

//                   {months.map((month) => (
//                     <option
//                       key={month}
//                       value={month}
//                     >
//                       {month}
//                     </option>
//                   ))}
//                 </select>

//                 <select
//                   className={inputClass}
//                   aria-label="Birth day"
//                   required
//                   disabled={!values.month}
//                   value={values.day}
//                   onChange={(e) =>
//                     change(
//                       "day",
//                       e.target.value
//                     )
//                   }
//                 >
//                   <option value="">
//                     Day
//                   </option>

//                   {Array.from(
//                     { length: maxDay },
//                     (_, index) => index + 1
//                   ).map((day) => (
//                     <option
//                       key={day}
//                       value={String(day)}
//                     >
//                       {day}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </section>
//         )}

//         {/* STEP 2: CONTACT DETAILS */}
//         {step === 1 && (
//           <section
//             aria-label="Contact details"
//             className="space-y-4"
//           >
//             <label className={labelClass}>
//               Email address{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="email"
//                 autoComplete="email"
//                 required
//                 maxLength={254}
//                 placeholder="you@example.com"
//                 value={values.email}
//                 onChange={(e) =>
//                   change(
//                     "email",
//                     e.target.value
//                   )
//                 }
//               />
//             </label>

//             <label className={labelClass}>
//               WhatsApp number{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="tel"
//                 autoComplete="tel"
//                 required
//                 maxLength={20}
//                 placeholder="+234 801 234 5678"
//                 value={values.whatsapp}
//                 onChange={(e) =>
//                   change(
//                     "whatsapp",
//                     e.target.value
//                   )
//                 }
//               />
//             </label>

//             <label className={labelClass}>
//               Instagram handle{" "}
//               <span className="font-normal text-[#888888]">
//                 (optional)
//               </span>

//               <span className="relative block">
//                 <AtSign
//                   size={18}
//                   aria-hidden="true"
//                   className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]"
//                 />

//                 <input
//                   className={`${inputClass} pl-11`}
//                   maxLength={31}
//                   placeholder="@yourhandle"
//                   value={values.instagram}
//                   onChange={(e) =>
//                     change(
//                       "instagram",
//                       e.target.value
//                     )
//                   }
//                 />
//               </span>
//             </label>
//           </section>
//         )}

//         {/* STEP 3: ACCOUNT */}
//         {step === 2 && (
//           <section
//             aria-label="Account setup"
//             className="space-y-4"
//           >
//             <label className={labelClass}>
//               Nickname{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="text"
//                 autoComplete="off"
//                 required
//                 minLength={3}
//                 maxLength={30}
//                 placeholder="Choose your nickname"
//                 value={values.nickname}
//                 onChange={(e) =>
//                   change(
//                     "nickname",
//                     e.target.value
//                   )
//                 }
//               />

//               <p className="mt-2 text-xs font-normal text-[#777777]">
//                 Use 3–30 letters, numbers,
//                 underscores, or periods.
//               </p>
//             </label>

//             <label className={labelClass}>
//               Password{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="password"
//                 autoComplete="new-password"
//                 required
//                 minLength={8}
//                 maxLength={128}
//                 placeholder="At least 8 characters"
//                 value={values.password}
//                 onChange={(e) =>
//                   change(
//                     "password",
//                     e.target.value
//                   )
//                 }
//               />
//             </label>

//             <label className={labelClass}>
//               Confirm password{" "}
//               <span className="text-[#FF0000]">
//                 *
//               </span>

//               <input
//                 className={inputClass}
//                 type="password"
//                 autoComplete="new-password"
//                 required
//                 placeholder="Confirm your password"
//                 value={
//                   values.confirmPassword
//                 }
//                 onChange={(e) =>
//                   change(
//                     "confirmPassword",
//                     e.target.value
//                   )
//                 }
//               />
//             </label>
//           </section>
//         )}

//         {/* STEP 4: PAYMENT */}
//         {step === 3 && (
//           <section
//             aria-label="Payment review"
//             className="space-y-5"
//           >
//             <div className="rounded-[20px] border border-[#e8dfda] bg-[#faf8f6] p-5 sm:p-6">
//               <div className="flex flex-wrap items-start justify-between gap-3">
//                 <div>
//                   <h4 className="text-base font-black text-[#111111]">
//                     Bigger&apos;s Yard
//                     Christmas 2026
//                   </h4>

//                   <p className="mt-3 flex items-center gap-2 text-sm text-[#777777]">
//                     <CalendarDays
//                       size={17}
//                       color="#FF0000"
//                     />
//                     25 December 2026 · Makurdi
//                   </p>
//                 </div>

//                 <span className="rounded-full bg-white px-4 py-1 text-xs font-bold text-[#777777]">
//                   Registration
//                 </span>
//               </div>

//               <div className="my-5 border-t border-[#e4ddda]" />

//               <dl className="space-y-4 text-sm">
//                 {[
//                   [
//                     "Full name",
//                     values.fullName,
//                   ],
//                   ["Email", values.email],
//                   [
//                     "WhatsApp",
//                     values.whatsapp,
//                   ],
//                   [
//                     "Nickname",
//                     values.nickname,
//                   ],
//                   [
//                     "Profile picture",
//                     photo
//                       ? "Selected"
//                       : "Not added",
//                   ],
//                 ].map(([label, value]) => (
//                   <div
//                     key={label}
//                     className="flex flex-wrap items-start justify-between gap-2"
//                   >
//                     <dt className="text-[#777777]">
//                       {label}
//                     </dt>

//                     <dd className="max-w-full break-all text-right font-bold text-[#111111]">
//                       {value}
//                     </dd>
//                   </div>
//                 ))}

//                 <div className="flex items-center justify-between gap-2">
//                   <dt className="text-[#777777]">
//                     Ticket status
//                   </dt>

//                   <dd className="font-bold text-[#b66b00]">
//                     {accountCreated
//                       ? "Awaiting payment"
//                       : "Not issued"}
//                   </dd>
//                 </div>
//               </dl>
//             </div>

//             <div className="flex items-start gap-3 text-sm leading-6 text-[#777777]">
//               <ShieldCheck
//                 size={21}
//                 color="#FF0000"
//                 className="mt-0.5 shrink-0"
//               />

//               <p>
//                 After registration, Paystack
//                 will open automatically. Your
//                 QR ticket will be issued only
//                 after successful payment
//                 verification.
//               </p>
//             </div>

//             {accountCreated && (
//               <div className="rounded-xl border border-green-200 bg-green-50 p-4">
//                 <p className="font-bold text-green-800">
//                   Your account has been created.
//                 </p>

//                 <p className="mt-2 text-sm text-green-800">
//                   You can retry payment without
//                   registering again.
//                 </p>
//               </div>
//             )}

//             {photoNotice && (
//               <div
//                 role="status"
//                 className="rounded-xl border border-[#e5e5e5] bg-[#f8f8f8] p-4 text-sm text-[#555555]"
//               >
//                 {photoNotice}
//               </div>
//             )}

//             {emailNotice && (
//               <div
//                 role="status"
//                 className="rounded-xl border border-[#e5e5e5] bg-[#f8f8f8] p-4 text-sm leading-6 text-[#555555]"
//               >
//                 {emailNotice}
//               </div>
//             )}
//           </section>
//         )}

//         {/* ERROR MESSAGE */}
//         {error && (
//           <div
//             role="alert"
//             className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4"
//           >
//             <p className="text-sm font-semibold leading-6 text-red-800">
//               {error}
//             </p>

//             {accountCreated && (
//               <Link
//                 href="/login"
//                 className="mt-3 inline-block text-sm font-bold text-[#FF0000] underline"
//               >
//                 Log in to your account
//               </Link>
//             )}
//           </div>
//         )}

//         {/* FORM BUTTONS */}
//         <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
//           {step > 0 && !accountCreated && (
//             <button
//               type="button"
//               onClick={goBack}
//               disabled={busy}
//               className="flex items-center justify-center gap-2 rounded-full border border-[#dedede] px-6 py-4 text-sm font-extrabold text-[#333333] disabled:opacity-50 sm:min-w-[120px]"
//             >
//               <ArrowLeft size={18} />
//               Back
//             </button>
//           )}

//           {step < 3 ? (
//             <button
//               type="button"
//               onClick={goForward}
//               disabled={!canContinue}
//               className="flex flex-1 items-center justify-center gap-3 rounded-full px-6 py-4 text-sm font-extrabold transition"
//               style={{
//                 backgroundColor: canContinue
//                   ? "#FF0000"
//                   : "#777777",
//                 color: "#FFFFFF",
//                 cursor: canContinue
//                   ? "pointer"
//                   : "not-allowed",
//               }}
//             >
//               Continue
//               <ArrowRight size={19} />
//             </button>
//           ) : (
//             <button
//               type="submit"
//               disabled={busy}
//               className="flex flex-1 items-center justify-center gap-3 rounded-full px-6 py-4 text-sm font-extrabold transition"
//               style={{
//                 backgroundColor: busy
//                   ? "#777777"
//                   : "#FF0000",
//                 color: "#FFFFFF",
//                 cursor: busy
//                   ? "not-allowed"
//                   : "pointer",
//               }}
//             >
//               {busy
//                 ? accountCreated
//                   ? "Opening Paystack..."
//                   : "Creating Account..."
//                 : accountCreated
//                 ? "Retry Payment"
//                 : "Register & Proceed to Payment"}

//               {!busy && (
//                 <ArrowRight size={19} />
//               )}
//             </button>
//           )}
//         </div>
//       </form>
//     </div>
//   );
// }




"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  AtSign,
  CalendarDays,
  Camera,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

type FormValues = {
  fullName: string;
  sex: string;
  month: string;
  day: string;
  email: string;
  whatsapp: string;
  instagram: string;
  password: string;
  confirmPassword: string;
};

const initialValues: FormValues = {
  fullName: "",
  sex: "",
  month: "",
  day: "",
  email: "",
  whatsapp: "",
  instagram: "",
  password: "",
  confirmPassword: "",
};

const inputClass =
  "mt-2 block w-full rounded-xl border border-[#d8d8d8] " +
  "bg-white px-4 py-3.5 text-[15px] text-[#161616] " +
  "outline-none transition placeholder:text-[#999] " +
  "focus:border-[#FF0000] focus:ring-2 focus:ring-red-500/10 " +
  "disabled:bg-gray-100";

const labelClass =
  "block text-[13px] font-bold text-[#303030]";

const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const supportedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function getMaxDay(month: string): number {
  if (month === "February") return 29;
  if (
    ["April", "June", "September", "November"].includes(month)
  ) {
    return 30;
  }
  return 31;
}

function getFormError(values: FormValues): string | null {
  if (values.fullName.trim().length < 2) {
    return "Please enter your full name.";
  }

  if (!values.sex) {
    return "Please select your sex.";
  }

  if (!months.includes(values.month)) {
    return "Please select your birth month.";
  }

  const day = Number(values.day);
  if (
    !values.day ||
    !Number.isInteger(day) ||
    day < 1 ||
    day > getMaxDay(values.month)
  ) {
    return "Please select a valid birth day.";
  }

  const email = values.email.trim();
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    return "Please enter a valid email address.";
  }

  const whatsapp = values.whatsapp.trim();
  const digits = whatsapp.replace(/\D/g, "");

  if (
    !/^\+?[\d\s()-]+$/.test(whatsapp) ||
    digits.length < 7 ||
    digits.length > 15
  ) {
    return "Please enter a valid WhatsApp number.";
  }

  if (
    values.password.length < 8 ||
    values.password.length > 128
  ) {
    return "Password must contain 8–128 characters.";
  }

  if (
    !values.confirmPassword ||
    values.password !== values.confirmPassword
  ) {
    return "Your passwords must match.";
  }

  return null;
}

export default function RegistrationForm() {
  const [values, setValues] =
    useState<FormValues>(initialValues);

  const [busy, setBusy] = useState(false);
  const [accountCreated, setAccountCreated] =
    useState(false);

  const [error, setError] = useState("");
  const [emailNotice, setEmailNotice] = useState("");
  const [photoNotice, setPhotoNotice] = useState("");

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] =
    useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const maxDay = getMaxDay(values.month);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null);
      return;
    }

    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function change(field: keyof FormValues, value: string) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "month" ? { day: "" } : {}),
    }));
    setError("");
  }

  function handlePhotoChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selected = event.target.files?.[0];
    if (!selected) return;

    setPhotoNotice("");

    if (!supportedImageTypes.includes(selected.type)) {
      setPhotoNotice("Use a JPG, PNG, or WebP picture.");
      event.target.value = "";
      return;
    }

    if (selected.size > MAX_PHOTO_SIZE) {
      setPhotoNotice(
        "Your picture must be smaller than 2 MB."
      );
      event.target.value = "";
      return;
    }

    setPhoto(selected);
    setError("");
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoNotice("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function scrollToForm() {
    formTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function uploadProfilePicture(userId: string) {
    if (!photo) return;

    const supabase = createClient();

    const extension =
      photo.type === "image/png"
        ? "png"
        : photo.type === "image/webp"
          ? "webp"
          : "jpg";

    const imagePath =
      `${userId}/avatar-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("profile-pictures")
      .upload(imagePath, photo, {
        contentType: photo.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data: publicData } = supabase.storage
      .from("profile-pictures")
      .getPublicUrl(imagePath);

    const { error: metadataError } =
      await supabase.auth.updateUser({
        data: {
          avatar_url: publicData.publicUrl,
          profile_picture_url: publicData.publicUrl,
        },
      });

    if (metadataError) {
      throw new Error(metadataError.message);
    }
  }

  async function requestWelcomeEmail() {
    try {
      const response = await fetch(
        "/api/registration/welcome",
        {
          method: "POST",
          cache: "no-store",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        const message =
          typeof result?.error === "string"
            ? result.error
            : "Registration email service unavailable.";

        console.error("Welcome email failed:", {
          status: response.status,
          message,
        });

        setEmailNotice(
          "Your account was created, but we could " +
          "not confirm that your registration email " +
          "was sent. You can still complete payment."
        );
        return;
      }

      if (result?.alreadyRequested) {
        setEmailNotice(
          "Your registration email was already requested. " +
          "Check your inbox and spam folder."
        );
      } else {
        setEmailNotice(
          "Your registration email has been requested. " +
          "Check your inbox and spam folder."
        );
      }
    } catch (cause) {
      console.error(
        "Welcome email request failed:",
        cause
      );

      setEmailNotice(
        "The registration email could not be requested. " +
        "You can still continue to payment."
      );
    }
  }

  async function startPayment() {
    const response = await fetch(
      "/api/paystack/initialize",
      {
        method: "POST",
        cache: "no-store",
      }
    );

    const result = await response
      .json()
      .catch(() => null);

    if (!response.ok) {
      throw new Error(
        typeof result?.error === "string"
          ? result.error
          : `Could not start Paystack (HTTP ${response.status}).`
      );
    }

    if (
      typeof result?.authorization_url !== "string"
    ) {
      throw new Error(
        "Paystack did not return a checkout link."
      );
    }

    const checkoutUrl = new URL(
      result.authorization_url
    );

    const allowedHosts = [
      "checkout.paystack.com",
      "paystack.com",
    ];

    if (
      checkoutUrl.protocol !== "https:" ||
      !allowedHosts.includes(checkoutUrl.hostname) ||
      checkoutUrl.username ||
      checkoutUrl.password
    ) {
      throw new Error(
        "The payment server returned an invalid checkout link."
      );
    }

    window.location.assign(checkoutUrl.toString());
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy) return;

    if (!accountCreated) {
      const validationError = getFormError(values);

      if (validationError) {
        setError(validationError);
        scrollToForm();
        return;
      }
    }

    setBusy(true);
    setError("");

    try {
      const supabase = createClient();

      const enteredEmail =
        values.email.trim().toLowerCase();

      const {
        data: userData,
        error: userError,
      } = await supabase.auth.getUser();

      if (
        userError &&
        !userError.message
          .toLowerCase()
          .includes("session missing")
      ) {
        console.warn(
          "Supabase session check:",
          userError.message
        );
      }

      const signedInUser = userData.user;

      if (
        signedInUser &&
        signedInUser.email?.toLowerCase() !==
          enteredEmail
      ) {
        throw new Error(
          "Another account is already signed in. " +
          "Log out before registering with a different email."
        );
      }

      if (!signedInUser) {
        if (accountCreated) {
          throw new Error(
            "Your account was already created. " +
            "Please log in to continue payment."
          );
        }

        // Keep an internal username for database compatibility.
        // Guests do not need to enter a nickname.
        const namePart =
          values.fullName
            .trim()
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "")
            .slice(0, 16) || "guest";

        const username =
          `${namePart}_${crypto.randomUUID()
            .replace(/-/g, "")
            .slice(0, 10)}`;

        const {
          data: signUpData,
          error: signUpError,
        } = await supabase.auth.signUp({
          email: enteredEmail,
          password: values.password,
          options: {
            data: {
              username,
              nickname: username,
              full_name: values.fullName.trim(),
              whatsapp: values.whatsapp.trim(),
              instagram: values.instagram.trim(),
              sex: values.sex,
              birth_month:
                months.indexOf(values.month) + 1,
              birth_day: Number(values.day),
            },
          },
        });

        if (signUpError) {
          throw new Error(signUpError.message);
        }

        if (!signUpData.user) {
          throw new Error(
            "Could not create your account. Please try again."
          );
        }

        if (!signUpData.session) {
          setAccountCreated(true);

          throw new Error(
            "Your account was created, but Supabase " +
            "requires email confirmation before payment. " +
            "Please check your email or Supabase settings."
          );
        }

        setAccountCreated(true);

        // Photo upload is optional.
        // A photo error must not stop ticket payment.
        if (photo) {
          try {
            await uploadProfilePicture(
              signUpData.user.id
            );

            setPhotoNotice(
              "Profile picture saved successfully."
            );
          } catch (photoError) {
            console.error(
              "Profile picture upload failed:",
              photoError
            );

            setPhotoNotice(
              "Your account was created, but your " +
              "profile picture was not saved. " +
              "You can still continue to payment."
            );
          }
        }

        const {
          data: confirmedSession,
          error: confirmedSessionError,
        } = await supabase.auth.getUser();

        if (
          confirmedSessionError ||
          confirmedSession.user?.id !==
            signUpData.user.id
        ) {
          console.warn(
            "Welcome email session not ready:",
            confirmedSessionError?.message ??
              "User mismatch"
          );

          setEmailNotice(
            "Your account is ready, but the registration " +
            "email could not be requested in this session. " +
            "You can still continue to payment."
          );
        } else {
          await requestWelcomeEmail();
        }
      } else {
        setAccountCreated(true);
      }

      await startPayment();
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not continue to payment.";

      console.error(
        "Registration/payment error:",
        message
      );

      setError(message);
      scrollToForm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={formTopRef} className="scroll-mt-24">
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-7 border-b border-[#ececec] pb-5">
          <p className="mb-2 text-[11px] font-black tracking-[.2em] text-[#FF0000]">
            CHRISTMAS RENDEZVOUS 2026
          </p>

          <h3 className="text-2xl font-black tracking-tight text-[#111111]">
            Register for Bigger&apos;s Yard
          </h3>

          <p className="mt-2 text-sm leading-6 text-[#777777]">
            Complete your information below, create your
            account, and continue to secure payment.
          </p>
        </div>

        <div className="space-y-9">

          {/* BASIC INFORMATION */}
          <section
            aria-label="Basic information"
            className="space-y-4"
          >
            <h4 className="text-lg font-black text-[#111111]">
              Basic information
            </h4>

            {/* OPTIONAL PHOTO */}
            <div className="rounded-2xl border border-[#e5e5e5] bg-[#fafafa] p-5">
              <div className="flex items-center gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-[#eeeeee] bg-white">
                  {photoPreview ? (
                    <Image
                      src={photoPreview}
                      alt="Profile picture preview"
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[#999999]">
                      <UserRound size={35} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#111111]">
                    Profile picture
                    <span className="ml-2 font-normal text-[#888888]">
                      (optional)
                    </span>
                  </p>

                  <p className="mt-1 text-xs leading-5 text-[#777777]">
                    JPG, PNG, or WebP. Maximum 2 MB.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        fileInputRef.current?.click()
                      }
                      className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-bold text-white"
                    >
                      <Camera size={15} />
                      {photo ? "Change photo" : "Add photo"}
                    </button>

                    {photo && (
                      <button
                        type="button"
                        onClick={removePhoto}
                        className="inline-flex items-center gap-1 rounded-full border border-[#ddd] px-3 py-2 text-xs font-bold text-[#555]"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="hidden"
                aria-label="Upload optional profile picture"
              />

              {photoNotice && (
                <p
                  role="status"
                  className="mt-3 text-xs leading-5 text-[#555555]"
                >
                  {photoNotice}
                </p>
              )}
            </div>

            <label className={labelClass}>
              Full name <span className="text-[#FF0000]">*</span>
              <input
                className={inputClass}
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={120}
                placeholder="Your full name"
                value={values.fullName}
                onChange={(e) =>
                  change("fullName", e.target.value)
                }
              />
            </label>

            <label className={labelClass}>
              Sex <span className="text-[#FF0000]">*</span>
              <select
                className={inputClass}
                required
                value={values.sex}
                onChange={(e) =>
                  change("sex", e.target.value)
                }
              >
                <option value="">Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="prefer-not">
                  Prefer not to say
                </option>
              </select>
            </label>

            <div>
              <p className={labelClass}>
                Birthday — month and day only{" "}
                <span className="text-[#FF0000]">*</span>
              </p>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <select
                  className={inputClass}
                  aria-label="Birth month"
                  required
                  value={values.month}
                  onChange={(e) =>
                    change("month", e.target.value)
                  }
                >
                  <option value="">Month</option>
                  {months.map((month) => (
                    <option key={month} value={month}>
                      {month}
                    </option>
                  ))}
                </select>

                <select
                  className={inputClass}
                  aria-label="Birth day"
                  required
                  disabled={!values.month}
                  value={values.day}
                  onChange={(e) =>
                    change("day", e.target.value)
                  }
                >
                  <option value="">Day</option>
                  {Array.from(
                    { length: maxDay },
                    (_, index) => index + 1
                  ).map((day) => (
                    <option
                      key={day}
                      value={String(day)}
                    >
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* CONTACT DETAILS */}
          <section
            aria-label="Contact details"
            className="space-y-4 border-t border-[#ececec] pt-7"
          >
            <h4 className="text-lg font-black text-[#111111]">
              Contact details
            </h4>

            <label className={labelClass}>
              Email address{" "}
              <span className="text-[#FF0000]">*</span>

              <input
                className={inputClass}
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) =>
                  change("email", e.target.value)
                }
              />
            </label>

            <label className={labelClass}>
              WhatsApp number{" "}
              <span className="text-[#FF0000]">*</span>

              <input
                className={inputClass}
                type="tel"
                autoComplete="tel"
                required
                maxLength={20}
                placeholder="+234 801 234 5678"
                value={values.whatsapp}
                onChange={(e) =>
                  change("whatsapp", e.target.value)
                }
              />
            </label>

            <label className={labelClass}>
              Instagram handle{" "}
              <span className="font-normal text-[#888888]">
                (optional)
              </span>

              <span className="relative block">
                <AtSign
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]"
                />

                <input
                  className={`${inputClass} pl-11`}
                  maxLength={31}
                  placeholder="@yourhandle"
                  value={values.instagram}
                  onChange={(e) =>
                    change("instagram", e.target.value)
                  }
                />
              </span>
            </label>
          </section>

          {/* ACCOUNT SETUP */}
          <section
            aria-label="Account setup"
            className="space-y-4 border-t border-[#ececec] pt-7"
          >
            <h4 className="text-lg font-black text-[#111111]">
              Create your account
            </h4>

            <label className={labelClass}>
              Password{" "}
              <span className="text-[#FF0000]">*</span>

              <input
                className={inputClass}
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                placeholder="At least 8 characters"
                value={values.password}
                onChange={(e) =>
                  change("password", e.target.value)
                }
              />
            </label>

            <label className={labelClass}>
              Confirm password{" "}
              <span className="text-[#FF0000]">*</span>

              <input
                className={inputClass}
                type="password"
                autoComplete="new-password"
                required
                placeholder="Confirm your password"
                value={values.confirmPassword}
                onChange={(e) =>
                  change(
                    "confirmPassword",
                    e.target.value
                  )
                }
              />
            </label>
          </section>

          {/* PAYMENT REVIEW */}
          <section
            aria-label="Payment review"
            className="space-y-5 border-t border-[#ececec] pt-7"
          >
            <h4 className="text-lg font-black text-[#111111]">
              Payment
            </h4>

            <div className="rounded-[20px] border border-[#e8dfda] bg-[#faf8f6] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="text-base font-black text-[#111111]">
                    Bigger&apos;s Yard Christmas 2026
                  </h4>

                  <p className="mt-3 flex items-center gap-2 text-sm text-[#777777]">
                    <CalendarDays
                      size={17}
                      color="#FF0000"
                    />
                    25 December 2026 · Makurdi
                  </p>
                </div>

                <span className="rounded-full bg-white px-4 py-1 text-xs font-bold text-[#777777]">
                  Registration
                </span>
              </div>

              <div className="my-5 border-t border-[#e4ddda]" />

              <dl className="space-y-4 text-sm">
                {[
                  ["Full name", values.fullName],
                  ["Email", values.email],
                  ["WhatsApp", values.whatsapp],
                  [
                    "Profile picture",
                    photo ? "Selected" : "Not added",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-wrap items-start justify-between gap-2"
                  >
                    <dt className="text-[#777777]">
                      {label}
                    </dt>

                    <dd className="max-w-full break-all text-right font-bold text-[#111111]">
                      {value}
                    </dd>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#777777]">
                    Ticket status
                  </dt>

                  <dd className="font-bold text-[#b66b00]">
                    {accountCreated
                      ? "Awaiting payment"
                      : "Not issued"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-start gap-3 text-sm leading-6 text-[#777777]">
              <ShieldCheck
                size={21}
                color="#FF0000"
                className="mt-0.5 shrink-0"
              />

              <p>
                After registration, Paystack will open
                automatically. Your QR ticket will be
                issued only after successful payment
                verification.
              </p>
            </div>

            {accountCreated && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="font-bold text-green-800">
                  Your account has been created.
                </p>

                <p className="mt-2 text-sm text-green-800">
                  You can retry payment without
                  registering again.
                </p>
              </div>
            )}

            {photoNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#e5e5e5] bg-[#f8f8f8] p-4 text-sm text-[#555555]"
              >
                {photoNotice}
              </div>
            )}

            {emailNotice && (
              <div
                role="status"
                className="rounded-xl border border-[#e5e5e5] bg-[#f8f8f8] p-4 text-sm leading-6 text-[#555555]"
              >
                {emailNotice}
              </div>
            )}
          </section>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm font-semibold leading-6 text-red-800">
              {error}
            </p>

            {accountCreated && (
              <Link
                href="/login"
                className="mt-3 inline-block text-sm font-bold text-[#FF0000] underline"
              >
                Log in to your account
              </Link>
            )}
          </div>
        )}

        {/* SINGLE REGISTRATION BUTTON */}
        <div className="mt-8">
          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-full px-6 py-4 text-sm font-extrabold transition disabled:opacity-60"
            style={{
              backgroundColor: busy
                ? "#777777"
                : "#FF0000",
              color: "#FFFFFF",
              cursor: busy
                ? "not-allowed"
                : "pointer",
            }}
          >
            {busy
              ? accountCreated
                ? "Opening Paystack..."
                : "Creating Account..."
              : accountCreated
                ? "Retry Payment"
                : "Proceed to Payment"}

            {!busy && <ArrowRight size={19} />}
          </button>
        </div>
      </form>
    </div>
  );
}
