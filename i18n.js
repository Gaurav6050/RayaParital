import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // Step 0 - Welcome
      "welcome.title": "Welcome. Let's start with your name — because your story matters here.",
      "welcome.subtitle": "What should we call you?",
      "welcome.firstName": "First Name",
      "welcome.lastName": "Last Name",
      "welcome.firstNamePlaceholder": "Enter your first name",
      "welcome.lastNamePlaceholder": "Enter your last name",
      
      // Step 1 - Support Type
      "supportType.title": "Tell us About What Kind of Support You Need Right Now",
      "supportType.subtitle": "We're here to listen — not just to your symptoms, but your needs. Our Doulas provide care for many different journeys.",
      "supportType.birth": "Birth Support",
      "supportType.birthDesc": "Pregnancy, labor, delivery & postpartum care",
      "supportType.postpartum": "Postpartum Support",
      "supportType.postpartumDesc": "Support after delivery, recovery & newborn care",
      "supportType.loss": "Pregnancy Loss",
      "supportType.lossDesc": "Support for miscarriage or stillbirth",
      "supportType.abortion": "Abortion Support",
      "supportType.abortionDesc": "Care before, during & after your procedure",
      
      // Step 2 - Contact
      "contact.title": "Staying connected helps us care better.",
      "contact.subtitle": "How should we reach out when something matters?",
      "contact.email": "Email Address",
      "contact.emailPlaceholder": "you@example.com",
      "contact.phone": "Cell Phone Number",
      "contact.phonePlaceholder": "(555) 123-4567",
      "contact.phoneHint": "We'll text you appointment reminders and updates",
      "contact.consent": "I agree to receive text messages from Raya Health and my care team about my care. Message and data rates may apply.",
      "contact.consentNote": "Reply STOP to unsubscribe",
      "contact.preferredMethod": "What is your preferred method of contact?",
      "contact.emailMethod": "Email",
      "contact.textMethod": "Text Message",
      "contact.phoneMethod": "Phone Call",
      
      // Step 3 - Address
      "address.title": "Where are you located?",
      "address.subtitle": "We need this to verify your insurance coverage and find doulas in your area.",
      "address.street": "Street Address",
      "address.streetPlaceholder": "Start typing to search your address...",
      "address.city": "City",
      "address.cityPlaceholder": "City",
      "address.state": "State",
      "address.zip": "ZIP",
      "address.zipPlaceholder": "Zip",
      "address.statePlaceholder": "Select",
      
      // Step 4 - Care Location
      "careLocation.birthTitle": "Where do you plan to give birth?",
      "careLocation.birthSubtitle": "Whether it's at home, in a hospital, or somewhere else - knowing this helps us support you better.",
      "careLocation.abortionTitle": "Where will your care take place?",
      "careLocation.abortionSubtitle": "Whether you're planning an in-clinic visit, taking pills at home, or figuring things out - you're not alone. We're here to meet you where you are.",
      "careLocation.postpartumTitle": "Where are you spending most of your time right now?",
      "careLocation.postpartumSubtitle": "Home, staying with family, somewhere else - this helps us understand how to best support your recovery and rhythm.",
      "careLocation.lossTitle": "Where are you spending most of your time right now?",
      "careLocation.lossSubtitle": "Home, staying with family, somewhere else - this helps us understand how to best support you during this difficult time.",
      "careLocation.location": "Location",
      "careLocation.placeholder": "Search location...",
      "careLocation.hint": "Start typing to search locations near you",
      "careLocation.unknown": "I don't know yet",
      "careLocation.unknownCheckbox": "I don't know yet",
      "careLocation.notes": "Notes (optional)",
      "careLocation.notesLabel": "Notes (optional)",
      "careLocation.notesPlaceholder": "Add any details about your location",
      
      // Step 5 - DOB & Dates
      "dates.title": "Tell us about you",
      "dates.dob": "Your Date of Birth",
      "dates.ageComplianceUnder12Title": "Thanks for reaching out.",
      "dates.ageComplianceUnder12Text": "We want to make sure you get the right kind of support - and that it's safe and appropriate for your age. One of our care team members will follow up with you directly.",
      "dates.ageComplianceUnder12Title": "Thanks for reaching out.",
      "dates.ageComplianceUnder12Text": "We want to make sure you get the right kind of support - and that it's safe and appropriate for your age. One of our care team members will follow up with you directly.",
      "dates.ageComplianceMinorTitle": "Thanks, we've got your info.",
      "dates.ageComplianceMinorText": "Just so you know, in California you can make your own choices about certain kinds of care, and we're here to support you - fully and privately.",
      "dates.ageComplianceMinorHelp": "If you ever need help understanding your rights, we can connect you to someone who can walk you through it.",
      "dates.ageComplianceGenericMinor": "We want to make sure you get the right kind of support. A member of our care team will review your case closely.",
      "dates.submit": "Submit Information",
      "dates.birthDueDate": "When is your baby due?",
      "dates.abortionDate": "When was the first day of your last period - or do you know how far along you might be?",
      "dates.abortionSkip": "(You can skip if you prefer)",
      "dates.lossDate": "If comfortable, when did the miscarriage happen?",
      "dates.lossSkip": "(You can skip this)",
      "dates.postpartumDate": "When was your baby born?",
      "dates.dobLabel": "What's your Date of Birth",
      
      "careType.birth.title": "We'd love to get to know you better — your care is personal, and so are you.",
      "careType.birth.dateLabel": "When is your baby due?",
      "careType.birth.dateSubtitle": "If you're not sure yet, just give us your best estimate.",
      
      "careType.abortion.title": "Thank you for being here. Your comfort and safety matter to us.",
      "careType.abortion.dateLabel": "If you're open to sharing, when was the first day of your last period — or do you know how far along you might be?",
      "careType.abortion.dateSubtitle": "(This helps us better understand your care timeline. You can skip this if you'd prefer.)",
      
      "careType.loss.title": "We're so sorry you've experienced this loss. You're not alone here.",
      "careType.loss.dateLabel": "If you're comfortable, would you like to share when the miscarriage happened?",
      "careType.loss.dateSubtitle": "(You're welcome to skip this if it feels too tender right now.)",
      
      "careType.postpartum.title": "Thanks for sharing this part of your journey with us — we're here for you now, not just before.",
      "careType.postpartum.dateLabel": "When was your baby born?",
      "careType.postpartum.dateSubtitle": "(This just helps us understand where you are in your healing and support timeline.)",
      
      // Step 6 - Insurance Question
      "insurance.checkTitle": "Would you like us to check if your insurance covers the doula benefit?",
      "insurance.checkSubtitle": "Many insurance plans, including Medi-Cal, cover doula services at no cost to you.",
      "insurance.yes": "Yes, check my coverage",
      "insurance.no": "No, I'll self-pay",
      
      // Step 7 - Insurance Details
      "insurance.detailsTitle": "Please add your Health Insurance Details Below",
      "insurance.detailsSubtitle": "This step is optional, but helps us verify your coverage faster.",
      "insurance.plansTitle": "We accept major health plans including:",
      "insurance.provider": "Insurance Provider",
      "insurance.providerPlaceholder": "Select your provider",
      "insurance.other": "Other (please specify)",
      "insurance.otherPlaceholder": "Enter your insurance provider name",
      "insurance.coverage": "View typical coverage details",
      "insurance.coverageToggle": "View typical coverage details",
      "insurance.skip": "Skip this step →",
      
      // Step 8 - Verification
      "verification.title": "Insurance Verification",
      "verification.subtitle": "Please provide your Member ID or upload the front of your insurance card.",
      "verification.memberId": "Member ID",
      "verification.memberIdPlaceholder": "Enter your member ID",
      "verification.frontCard": "Front of Card",
      "verification.backCard": "Back of Card (optional)",
      "verification.uploadClick": "Click to upload",
      "verification.orDivider": "OR",
      
      // Step 9 - Verifying/Success
      "verifying.title": "Verifying Your Benefit...",
      "verifying.subtitle": "We're checking your coverage for doula services.",
      "success.title": "Congratulations!",
      "success.subtitle": "You're covered for the doula benefit!",
      "success.benefitsTitle": "This is what you get:",
      "success.benefit1": "Up to 6 prenatal visits with your doula",
      "success.benefit2": "Continuous support during labor & delivery",
      "success.benefit3": "Up to 3 postpartum visits after birth",
      "success.benefit4": "24/7 phone & text support throughout your journey",
      
      // Step 10 - Services
      "services.title": "What services are you interested in?",
      "services.subtitle": "Select all that apply",
      "services.prenatal": "Prenatal Support",
      "services.labor": "Labor & Delivery Support",
      "services.postpartum": "Postpartum Care",
      "services.lactation": "Lactation Support",
      "services.mental": "Mental Health Support",
      "services.nutrition": "Nutrition Guidance",
      "services.recovery": "Recovery Planning",
      "services.newbornCare": "Newborn Care Education",
      "services.sleepSupport": "Sleep Support",
      "services.returnToWork": "Return To Work Planning",
      "services.postpartumRecovery": "Postpartum Recovery Support",
      "services.emotionalLoss": "Emotional Support During Loss",
      "services.hospitalAccompaniment": "Hospital Accompaniment",
      "services.griefCounseling": "Grief Counseling Referrals",
      "services.returnToWorkSupport": "Return To Work Support",
      "services.preProcedure": "Pre-procedure Support",
      "services.procedureAccompaniment": "Procedure Accompaniment",
      "services.postProcedureCare": "Post-procedure Care",
      "services.emotionalSupport": "Emotional Support",
      "services.preferences": "What are you looking for in a doula?",
      "services.preferencesPlaceholder": "Tell us what's important to you...",
      "services.submit": "Continue to Care Portal →",
      
      // Navigation
      "nav.back": "← Back",
      "nav.continue": "Continue →",
      "nav.continueBasic": "Continue",
      
      // Common
      "common.loading": "Loading...",
      "common.step": "Step",
      "common.of": "of",
      "common.andOr": "AND/OR",
      "common.clear": "Clear"
    }
  },
  es: {
    translation: {
      // Step 0
      "welcome.title": "Bienvenida. Comencemos con tu nombre — porque tu historia importa aquí.",
      "welcome.subtitle": "¿Cómo deberíamos llamarte?",
      "welcome.firstName": "Nombre",
      "welcome.lastName": "Apellido",
      "welcome.firstNamePlaceholder": "Ingresa tu nombre",
      "welcome.lastNamePlaceholder": "Ingresa tu apellido",
      
      // Step 1
      "supportType.title": "Cuéntanos Qué Tipo de Apoyo Necesitas Ahora",
      "supportType.subtitle": "Estamos aquí para escuchar — no solo tus síntomas, sino tus necesidades. Nuestras Doulas brindan atención en muchos viajes diferentes.",
      "supportType.birth": "Apoyo en Parto",
      "supportType.birthDesc": "Embarazo, parto, nacimiento y atención posparto",
      "supportType.postpartum": "Apoyo Posparto",
      "supportType.postpartumDesc": "Apoyo después del parto, recuperación y cuidado del recién nacido",
      "supportType.loss": "Pérdida del Embarazo",
      "supportType.lossDesc": "Apoyo por aborto espontáneo o muerte fetal",
      "supportType.abortion": "Apoyo para Aborto",
      "supportType.abortionDesc": "Atención antes, durante y después de tu procedimiento",
      
      // Step 2
      "contact.title": "Mantenerse conectada nos ayuda a cuidarte mejor.",
      "contact.subtitle": "¿Cómo deberíamos comunicarnos cuando algo importa?",
      "contact.email": "Correo Electrónico",
      "contact.emailPlaceholder": "tu@ejemplo.com",
      "contact.phone": "Número de Celular",
      "contact.phonePlaceholder": "(555) 123-4567",
      "contact.phoneHint": "Te enviaremos record atorios de citas y actualizaciones",
      "contact.consent": "Acepto recibir mensajes de texto de Raya Health y mi equipo de atención sobre mi cuidado. Pueden aplicar tarifas de mensajes y datos.",
      "contact.consentNote": "Responde STOP para cancelar suscripción",
      "contact.preferredMethod": "¿Cuál es tu método de contacto preferido?",
      "contact.emailMethod": "Correo electrónico",
      "contact.textMethod": "Mensaje de texto",
      "contact.phoneMethod": "Llamada telefónica",
      
      // Step 3
      "address.title": "¿Dónde te encuentras?",
      "address.subtitle": "Necesitamos esto para verificar tu cobertura de seguro y encontrar doulas en tu área.",
      "address.street": "Dirección",
      "address.streetPlaceholder": "Comienza a escribir para buscar tu dirección...",
      "address.city": "Ciudad",
      "address.cityPlaceholder": "Ciudad",
      "address.state": "Estado",
      "address.zip": "Código Postal",
      "address.zipPlaceholder": "Código postal",
      "address.statePlaceholder": "Seleccionar",
      
      // Step 4
      "careLocation.birthTitle": "¿Dónde planeas dar a luz?",
      "careLocation.birthSubtitle": "Ya sea en casa, en un hospital o en otro lugar - saber esto nos ayuda a apoyarte mejor.",
      "careLocation.abortionTitle": "¿Dónde se llevará a cabo tu atención?",
      "careLocation.abortionSubtitle": "Ya sea que planees una visita en clínica, tomar pastillas en casa o estés averiguando - no estás sola. Estamos aquí para encontrarte donde estés.",
      "careLocation.postpartumTitle": "¿Dónde pasas la mayor parte de tu tiempo ahora?",
      "careLocation.postpartumSubtitle": "Casa, con familia, otro lugar - esto nos ayuda a entender cómo apoyar mejor tu recuperación y ritmo.",
      "careLocation.lossTitle": "¿Dónde pasas la mayor parte de tu tiempo ahora?",
      "careLocation.lossSubtitle": "Casa, con familia, otro lugar - esto nos ayuda a entender cómo apoyarte mejor durante este momento difícil.",
      "careLocation.location": "Ubicación",
      "careLocation.placeholder": "Buscar ubicación...",
      "careLocation.hint": "Comienza a escribir para buscar ubicaciones cerca de ti",
      "careLocation.unknown": "No lo sé todavía",
      "careLocation.unknownCheckbox": "No lo sé todavía",
      "careLocation.notes": "Notas (opcional)",
      "careLocation.notesLabel": "Notas (opcional)",
      "careLocation.notesPlaceholder": "Agrega cualquier detalle sobre tu ubicación",
      
      // Step 5
      "dates.title": "Cuéntanos sobre ti",
      "dates.dob": "Tu Fecha de Nacimiento",
      "dates.ageComplianceUnder12Title": "Gracias por comunicarte.",
      "dates.ageComplianceUnder12Text": "Queremos asegurarnos de que recibas el tipo correcto de apoyo - y que sea seguro y apropiado para tu edad. Un miembro de nuestro equipo de atención se comunicará contigo directamente.",
      "dates.ageComplianceUnder12Title": "Gracias por comunicarte.",
      "dates.ageComplianceUnder12Text": "Queremos asegurarnos de que recibas el tipo correcto de apoyo - y que sea seguro y apropiado para tu edad. Un miembro de nuestro equipo de atención se comunicará contigo directamente.",
      "dates.ageComplianceMinorTitle": "Gracias, hemos recibido tu información.",
      "dates.ageComplianceMinorText": "Para que sepas, en California puedes tomar tus propias decisiones sobre ciertos tipos de atención, y estamos aquí para apoyarte - completa y privadamente.",
      "dates.ageComplianceMinorHelp": "Si alguna vez necesitas ayuda para entender tus derechos, podemos conectarte con alguien que pueda guiarte.",
      "dates.ageComplianceGenericMinor": "Queremos asegurarnos de que recibas el tipo correcto de apoyo. Un miembro de nuestro equipo de atención revisará tu caso de cerca.",
      "dates.submit": "Enviar Información",
      "dates.birthDueDate": "¿Cuándo nace tu bebé?",
      "dates.abortionDate": "¿Cuándo fue el primer día de tu último período - o sabes cuánto tiempo tienes?",
      "dates.abortionSkip": "(Puedes omitir si prefieres)",
      "dates.lossDate": "Si te sientes cómoda, ¿cuándo ocurrió el aborto espontáneo?",
      "dates.lossSkip": "(Puedes omitir esto)",
      "dates.postpartumDate": "¿Cuándo nació tu bebé?",
      "dates.dobLabel": "¿Cuál es tu fecha de nacimiento?",

      "careType.birth.title": "Nos encantaría conocerte mejor — tu atención es personal, y tú también.",
      "careType.birth.dateLabel": "¿Cuándo nacerá tu bebé?",
      "careType.birth.dateSubtitle": "Si no estás segura aún, solo danos tu mejor estimación.",

      "careType.abortion.title": "Gracias por estar aquí. Tu comodidad y seguridad nos importan.",
      "careType.abortion.dateLabel": "Si estás abierta a compartir, ¿cuándo fue el primer día de tu último período — o sabes qué tan avanzado está?",
      "careType.abortion.dateSubtitle": "(Esto nos ayuda a entender mejor tu línea de tiempo de atención. Puedes saltar esto si prefieres.)",

      "careType.loss.title": "Lamentamos mucho que hayas experimentado esta pérdida. No estás sola aquí.",
      "careType.loss.dateLabel": "Si te sientes cómoda, ¿te gustaría compartir cuándo ocurrió el aborto espontáneo?",
      "careType.loss.dateSubtitle": "(Eres bienvenida a saltar esto si se siente demasiado sensible en este momento.)",

      "careType.postpartum.title": "Gracias por compartir esta parte de tu viaje con nosotros — estamos aquí para ti ahora, no solo antes.",
      "careType.postpartum.dateLabel": "¿Cuándo nació tu bebé?",
      "careType.postpartum.dateSubtitle": "(Esto solo nos ayuda a entender dónde estás en tu recuperación y línea de tiempo de apoyo.)",
      
      // Step 6
      "insurance.checkTitle": "¿Te gustaría que verifiquemos si tu seguro cubre el beneficio de doula?",
      "insurance.checkSubtitle": "Muchos planes de seguro, incluido Medi-Cal, cubren servicios de doula sin costo para ti.",
      "insurance.yes": "Sí, verificar mi cobertura",
      "insurance.no": "No, pagaré por mi cuenta",
      
      // Step 7
      "insurance.detailsTitle": "Por favor agrega los Detalles de tu Seguro Médico",
      "insurance.detailsSubtitle": "Este paso es opcional, pero nos ayuda a verificar tu cobertura más rápido.",
      "insurance.plansTitle": "Aceptamos planes de salud principales incluyendo:",
      "insurance.provider": "Proveedor de Seguro",
      "insurance.providerPlaceholder": "Selecciona tu proveedor",
      "insurance.other": "Otro (por favor especifica)",
      "insurance.otherPlaceholder": "Ingresa el nombre de tu proveedor de seguro",
      "insurance.coverage": "Ver detalles típicos de cobertura",
      "insurance.coverageToggle": "Ver detalles típicos de cobertura",
      "insurance.skip": "Omitir este paso →",
      
      // Step 8
      "verification.title": "Verificación de Seguro",
      "verification.subtitle": "Por favor proporciona tu número de miembro o sube el frente de tu tarjeta de seguro.",
      "verification.memberId": "Número de Miembro",
      "verification.memberIdPlaceholder": "Ingresa tu número de miembro",
      "verification.frontCard": "Frente de la Tarjeta",
      "verification.backCard": "Reverso de la Tarjeta (opcional)",
      "verification.uploadClick": "Haz clic para subir",
      "verification.orDivider": "O",
      
      // Step 9
      "verifying.title": "Verificando tu Beneficio...",
      "verifying.subtitle": "Estamos verificando tu cobertura para servicios de doula.",
      "success.title": "¡Felicitaciones!",
      "success.subtitle": "¡Estás cubierta para el beneficio de doula!",
      "success.benefitsTitle": "Esto es lo que obtienes:",
      "success.benefit1": "Hasta 6 visitas prenatales con tu doula",
      "success.benefit2": "Apoyo continuo durante el parto y nacimiento",
      "success.benefit3": "Hasta 3 visitas posparto después del nacimiento",
      "success.benefit4": "Apoyo por teléfono y texto las 24 horas durante tu viaje",
      
      // Step 10
      "services.title": "¿Qué servicios te interesan?",
      "services.subtitle": "Selecciona todos los que apliquen",
      "services.prenatal": "Apoyo Prenatal",
      "services.labor": "Apoyo en Parto y Nacimiento",
      "services.postpartum": "Cuidado Posparto",
      "services.lactation": "Apoyo de Lactancia",
      "services.mental": "Apoyo de Salud Mental",
      "services.nutrition": "Orientación Nutricional",
      "services.recovery": "Planificación de Recuperación",
      "services.newbornCare": "Educación sobre el Cuidado del Recién Nacido",
      "services.sleepSupport": "Apoyo para el Sueño",
      "services.returnToWork": "Planificación para Regresar al Trabajo",
      "services.postpartumRecovery": "Apoyo de Recuperación Posparto",
      "services.emotionalLoss": "Apoyo Emocional Durante la Pérdida",
      "services.hospitalAccompaniment": "Acompañamiento al Hospital",
      "services.griefCounseling": "Referencias de Consejería para el Duelo",
      "services.returnToWorkSupport": "Apoyo para Regresar al Trabajo",
      "services.preProcedure": "Apoyo Pre-procedimiento",
      "services.procedureAccompaniment": "Acompañamiento durante el Procedimiento",
      "services.postProcedureCare": "Atención Post-procedimiento",
      "services.emotionalSupport": "Apoyo Emocional",
      "services.preferences": "¿Qué buscas en una doula?",
      "services.preferencesPlaceholder": "Cuéntanos qué es importante para ti...",
      "services.submit": "Continuar al Portal de Atención →",
      
      // Navigation
      "nav.back": "← Atrás",
      "nav.continue": "Continuar →",
      "nav.continueBasic": "Continuar",
      
      // Common
      "common.loading": "Cargando...",
      "common.step": "Paso",
      "common.of": "de",
      "common.andOr": "Y/O",
      "common.clear": "Borrar"
    }
  },
  fa: {
    translation: {
      // Step 0
      "welcome.title": "خوش آمدید. بیایید با نام شما شروع کنیم - چون داستان شما اینجا اهمیت دارد.",
      "welcome.subtitle": "چطور باید صدایتان کنیم؟",
      "welcome.firstName": "نام",
      "welcome.lastName": "نام خانوادگی",
      "welcome.firstNamePlaceholder": "نام خود را وارد کنید",
      "welcome.lastNamePlaceholder": "نام خانوادگی خود را وارد کنید",
      
      // Step 1
      "supportType.title": "به ما بگویید در حال حاضر به چه نوع حمایتی نیاز دارید",
      "supportType.subtitle": "ما اینجا هستیم تا گوش دهیم - نه فقط به علائم شما، بلکه به نیازهای شما. دولاهای ما مراقبت را در بسیاری از سفرهای مختلف ارائه می دهند.",
      "supportType.birth": "حمایت زایمان",
      "supportType.birthDesc": "بارداری، زایمان، تولد و مراقبت های پس از زایمان",
      "supportType.postpartum": "حمایت پس از زایمان",
      "supportType.postpartumDesc": "حمایت پس از زایمان، بهبودی و مراقبت از نوزاد",
      "supportType.loss": "از دست دادن بارداری",
      "supportType.lossDesc": "حمایت برای سقط جنین یا مرده زایی",
      "supportType.abortion": "حمایت سقط جنین",
      "supportType.abortionDesc": "مراقبت قبل، حین و بعد از روند شما",
      
      // Step 2
      "contact.title": "متصل ماندن به ما کمک می کند بهتر مراقبت کنیم.",
      "contact.subtitle": "وقتی چیزی مهم است چگونه باید با شما تماس بگیریم؟",
      "contact.email": "آدرس ایمیل",
      "contact.emailPlaceholder": "you@example.com",
      "contact.phone": "شماره تلفن همراه",
      "contact.phonePlaceholder": "(555) 123-4567",
      "contact.phoneHint": "ما یادآوری های قرار ملاقات و به روز رسانی ها را برای شما پیامک می کنیم",
      "contact.consent": "من موافقم پیام های متنی از Raya Health و تیم مراقبت من در مورد مراقبت من دریافت کنم. ممکن است هزینه های پیام و داده اعمال شود.",
      "contact.consentNote": "برای لغو اشتراک STOP پاسخ دهید",
      "contact.preferredMethod": "روش تماس ترجیحی شما چیست؟",
      "contact.emailMethod": "ایمیل",
      "contact.textMethod": "پیامک",
      "contact.phoneMethod": "تماس تلفنی",
      
      // Step 3
      "address.title": "کجا قرار دارید؟",
      "address.subtitle": "ما به این نیاز داریم تا پوشش بیمه شما را تأیید کنیم و دولاها را در منطقه شما پیدا کنیم.",
      "address.street": "آدرس خیابان",
      "address.streetPlaceholder": "شروع به تایپ کنید تا آدرس خود را جستجو کنید...",
      "address.city": "شهر",
      "address.cityPlaceholder": "شهر",
      "address.state": "ایالت",
      "address.zip": "کد پستی",
      "address.zipPlaceholder": "کد پستی",
      "address.statePlaceholder": "انتخاب کنید",
      
      // Step 4
      "careLocation.birthTitle": "کجا قصد دارید زایمان کنید؟",
      "careLocation.birthSubtitle": "چه در خانه، در بیمارستان یا جای دیگری - دانستن این به ما کمک می کند بهتر از شما حمایت کنیم.",
      "careLocation.abortionTitle": "مراقبت شما کجا انجام می شود؟",
      "careLocation.abortionSubtitle": "چه برنامه بازدید در کلینیک، مصرف قرص در خانه یا در حال فهمیدن چیزها باشید - تنها نیستید. ما اینجا هستیم تا هر کجا که هستید با شما ملاقات کنیم.",
      "careLocation.postpartumTitle": "در حال حاضر بیشتر وقت خود را کجا می گذرانید؟",
      "careLocation.postpartumSubtitle": "خانه، اقامت با خانواده، جای دیگر - این به ما کمک می کند بفهمیم چگونه بهترین حمایت را از بهبودی و ریتم شما ارائه دهیم.",
      "careLocation.lossTitle": "در حال حاضر بیشتر وقت خود را کجا می گذرانید؟",
      "careLocation.lossSubtitle": "خانه، اقامت با خانواده، جای دیگر - این به ما کمک می کند بفهمیم چگونه در این زمان دشوار بهترین حمایت را از شما ارائه دهیم.",
      "careLocation.location": "محل",
      "careLocation.placeholder": "جستجوی مکان...",
      "careLocation.hint": "شروع به تایپ کنید تا مکان های نزدیک خود را جستجو کنید",
      "careLocation.unknown": "هنوز نمی دانم",
      "careLocation.unknownCheckbox": "هنوز نمی دانم",
      "careLocation.notes": "یادداشت ها (اختیاری)",
      "careLocation.notesLabel": "یادداشت ها (اختیاری)",
      "careLocation.notesPlaceholder": "جزئیات مربوط به محل خود را اضافه کنید",
      
      // Step 5
      "dates.title": "در مورد خودتان به ما بگویید",
      "dates.dob": "تاریخ تولد شما",
      "dates.ageComplianceUnder12Title": "از تماس شما متشکریم.",
      "dates.ageComplianceUnder12Text": "ما می خواهیم مطمئن شویم که نوع مناسب حمایت را دریافت می کنید - و اینکه برای سن شما ایمن و مناسب است. یکی از اعضای تیم مراقبت ما مستقیماً با شما تماس خواهد گرفت.",
      "dates.ageComplianceUnder12Title": "از تماس شما متشکریم.",
      "dates.ageComplianceUnder12Text": "ما می خواهیم مطمئن شویم که نوع مناسب حمایت را دریافت می کنید - و اینکه برای سن شما ایمن و مناسب است. یکی از اعضای تیم مراقبت ما مستقیماً با شما تماس خواهد گرفت.",
      "dates.ageComplianceMinorTitle": "ممنون، اطلاعات شما را دریافت کردیم.",
      "dates.ageComplianceMinorText": "فقط بدانید، در کالیفرنیا می توانید در مورد انواع خاصی از مراقبت تصمیم بگیرید و ما اینجا هستیم تا از شما حمایت کنیم - کاملاً و خصوصی.",
      "dates.ageComplianceMinorHelp": "اگر زمانی برای درک حقوق خود به کمک نیاز داشتید، می‌توانیم شما را به کسی متصل کنیم که بتواند شما را راهنمایی کند.",
      "dates.ageComplianceGenericMinor": "ما می‌خواهیم مطمئن شویم که حمایت مناسب را دریافت می‌کنید. یکی از اعضای تیم مراقبت ما پرونده شما را به دقت بررسی خواهد کرد.",
      "dates.submit": "ارسال اطلاعات",
      "dates.birthDueDate": "نوزادتان چه موقع به دنیا می آید؟",
      "dates.abortionDate": "اولین روز آخرین دوره شما چه موقع بود - یا می دانید چقدر از بارداریتان گذشته؟",
      "dates.abortionSkip": "(در صورت تمایل می توانید رد کنید)",
      "dates.lossDate": "اگر راحت هستید، سقط جنین چه موقع اتفاق افتاد؟",
      "dates.lossSkip": "(می توانید این را رد کنید)",
      "dates.postpartumDate": "نوزادتان چه موقع به دنیا آمد؟",
      "dates.dobLabel": "تاریخ تولد شما چیست؟",

      "careType.birth.title": "ما دوست داریم شما را بهتر بشناسیم — مراقبت از شما شخصی است، و شما هم همینطور.",
      "careType.birth.dateLabel": "نوزادتان چه موقع به دنیا می آید؟",
      "careType.birth.dateSubtitle": "اگر هنوز مطمئن نیستید، فقط بهترین تخمین خود را بدهید.",

      "careType.abortion.title": "ممنون که اینجا هستید. راحتی و امنیت شما برای ما مهم است.",
      "careType.abortion.dateLabel": "اگر مایل به اشتراک‌گذاری هستید، اولین روز آخرین قاعدگی شما کی بود — یا می‌دانید چقدر از بارداری‌تان گذشته است؟",
      "careType.abortion.dateSubtitle": "(این به ما کمک می کند تا جدول زمانی مراقبت شما را بهتر درک کنیم. اگر ترجیح می دهید می توانید از این مرحله بگذرید.)",

      "careType.loss.title": "ما بسیار متاسفیم که شما این فقدان را تجربه کرده اید. شما اینجا تنها نیستید.",
      "careType.loss.dateLabel": "اگر راحت هستید، دوست دارید بگویید سقط جنین چه زمانی اتفاق افتاده است؟",
      "careType.loss.dateSubtitle": "(اگر در حال حاضر احساس می کنید خیلی حساس است، می توانید از این کار صرف نظر کنید.)",

      "careType.postpartum.title": "ممنون که این بخش از سفر خود را با ما به اشتراک گذاشتید — ما اکنون اینجا برای شما هستیم، نه فقط قبل از آن.",
      "careType.postpartum.dateLabel": "نوزادتان چه موقع به دنیا آمد؟",
      "careType.postpartum.dateSubtitle": "(این فقط به ما کمک می کند بفهمیم کجای جدول زمانی بهبودی و حمایت خود هستید.)",
      
      // Step 6
      "insurance.checkTitle": "آیا می خواهید ما بررسی کنیم که آیا بیمه شما مزایای دولا را پوشش می دهد؟",
      "insurance.checkSubtitle": "بسیاری از طرح های بیمه، از جمله Medi-Cal، خدمات دولا را بدون هزینه برای شما پوشش می دهند.",
      "insurance.yes": "بله، پوشش من را بررسی کنید",
      "insurance.no": "خیر، خودم پرداخت می کنم",
      
      // Step 7
      "insurance.detailsTitle": "لطفاً جزئیات بیمه درمانی خود را در زیر اضافه کنید",
      "insurance.detailsSubtitle": "این مرحله اختیاری است، اما به ما کمک می کند پوشش شما را سریعتر تأیید کنیم.",
      "insurance.plansTitle": "ما طرح های بهداشتی اصلی از جمله موارد زیر را قبول می کنیم:",
      "insurance.provider": "ارائه دهنده بیمه",
      "insurance.providerPlaceholder": "ارائه دهنده خود را انتخاب کنید",
      "insurance.other": "دیگر (لطفاً مشخص کنید)",
      "insurance.otherPlaceholder": "نام ارائه دهنده بیمه خود را وارد کنید",
      "insurance.coverage": "مشاهده جزئیات پوشش معمولی",
      "insurance.coverageToggle": "مشاهده جزئیات پوشش معمولی",
      "insurance.skip": "رد کردن این مرحله →",
      
      // Step 8
      "verification.title": "تأیید بیمه",
      "verification.subtitle": "لطفاً شماره عضویت خود را ارائه دهید یا جلوی کارت بیمه خود را آپلود کنید.",
      "verification.memberId": "شماره عضویت",
      "verification.memberIdPlaceholder": "شماره عضویت خود را وارد کنید",
      "verification.frontCard": "جلوی کارت",
      "verification.backCard": "پشت کارت (اختیاری)",
      "verification.uploadClick": "برای آپلود کلیک کنید",
      "verification.orDivider": "یا",
      
      // Step 9
      "verifying.title": "در حال تأیید مزایای شما...",
      "verifying.subtitle": "ما در حال بررسی پوشش شما برای خدمات دولا هستیم.",
      "success.title": "تبریک!",
      "success.subtitle": "شما برای مزایای دولا پوشش دارید!",
      "success.benefitsTitle": "این چیزی است که دریافت می کنید:",
      "success.benefit1": "تا 6 ویزیت قبل از زایمان با دولای خود",
      "success.benefit2": "حمایت مداوم در طول زایمان و تولد",
      "success.benefit3": "تا 3 ویزیت پس از زایمان بعد از تولد",
      "success.benefit4": "پشتیبانی تلفنی و پیامکی 24 ساعته در طول سفر شما",
      
      // Step 10
      "services.title": "به چه خدماتی علاقه مند هستید؟",
      "services.subtitle": "همه موارد قابل اجرا را انتخاب کنید",
      "services.prenatal": "حمایت قبل از زایمان",
      "services.labor": "حمایت زایمان و تولد",
      "services.postpartum": "مراقبت پس از زایمان",
      "services.lactation": "حمایت شیردهی",
      "services.mental": "حمایت سلامت روان",
      "services.nutrition": "راهنمایی تغذیه",
      "services.recovery": "برنامه‌ریزی بهبودی",
      "services.newbornCare": "آموزش مراقبت از نوزاد",
      "services.sleepSupport": "حمایت خواب",
      "services.returnToWork": "برنامه‌ریزی بازگشت به کار",
      "services.postpartumRecovery": "حمایت بهبودی پس از زایمان",
      "services.emotionalLoss": "حمایت عاطفی در طول از دست دادن",
      "services.hospitalAccompaniment": "همراهی بیمارستانی",
      "services.griefCounseling": "ارجاع مشاوره عزاداری",
      "services.returnToWorkSupport": "حمایت بازگشت به کار",
      "services.preProcedure": "حمایت قبل از روند",
      "services.procedureAccompaniment": "همراهی در روند",
      "services.postProcedureCare": "مراقبت پس از روند",
      "services.emotionalSupport": "حمایت عاطفی",
      "services.preferences": "در یک دولا به دنبال چه چیزی هستید؟",
      "services.preferencesPlaceholder": "به ما بگویید چه چیزی برای شما مهم است...",
      "services.submit": "ادامه به پورتال مراقبت →",
      
      // Navigation
      "nav.back": "← بازگشت",
      "nav.continue": "ادامه →",
      "nav.continueBasic": "ادامه",
      
      // Common
      "common.loading": "در حال بارگذاری...",
      "common.step": "مرحله",
      "common.of": "از",
      "common.andOr": "و/یا",
      "common.clear": "پاک کردن"
    }
  },
  prs: {
    translation: {
      // Step 0 - Dari uses same script as Farsi with minor vocabulary differences
      "welcome.title": "خوش آمدید. بیایید با نام شما شروع کنیم - چون داستان شما اینجا اهمیت دارد.",
      "welcome.subtitle": "چطور باید صدایتان کنیم؟",
      "welcome.firstName": "نام",
      "welcome.lastName": "تخلص",
      "welcome.firstNamePlaceholder": "نام خود را وارد کنید",
      "welcome.lastNamePlaceholder": "تخلص خود را وارد کنید",
      
      // Step 1
      "supportType.title": "به ما بگویید در حال حاضر به چه نوع حمایتی نیاز دارید",
      "supportType.subtitle": "ما اینجا هستیم تا گوش دهیم - نه فقط به علائم شما، بلکه به ضرورت های شما. دولاهای ما مراقبت را در بسیاری از سفرهای مختلف ارائه می دهند.",
      "supportType.birth": "حمایت زایمان",
      "supportType.birthDesc": "حاملگی، زایمان، تولد و مراقبت های بعد از زایمان",
      "supportType.postpartum": "حمایت بعد از زایمان",
      "supportType.postpartumDesc": "حمایت بعد از زایمان، بهبودی و مراقبت از نوزاد",
      "supportType.loss": "از دست دادن حاملگی",
      "supportType.lossDesc": "حمایت برای سقط جنین یا مرده زایی",
      "supportType.abortion": "حمایت سقط جنین",
      "supportType.abortionDesc": "مراقبت قبل، حین و بعد از روند شما",
      
      // Step 2
      "contact.title": "متصل ماندن به ما کمک می کند بهتر مراقبت کنیم.",
      "contact.subtitle": "وقتی چیزی مهم است چگونه باید با شما تماس بگیریم؟",
      "contact.email": "آدرس ایمیل",
      "contact.emailPlaceholder": "you@example.com",
      "contact.phone": "شماره تلفن همراه",
      "contact.phonePlaceholder": "(555) 123-4567",
      "contact.phoneHint": "ما یادآوری های قرار ملاقات و به روز رسانی ها را برای شما پیامک می کنیم",
      "contact.consent": "من موافقم پیام های متنی از Raya Health و تیم مراقبت من در مورد مراقبت من دریافت کنم. ممکن است هزینه های پیام و داده اعمال شود.",
      "contact.consentNote": "برای لغو اشتراک STOP پاسخ دهید",
      "contact.preferredMethod": "روش تماس ترجیحی شما چیست؟",
      "contact.emailMethod": "ایمیل",
      "contact.textMethod": "پیامک",
      "contact.phoneMethod": "تماس تلفنی",
      
      // Step 3
      "address.title": "کجا قرار دارید؟",
      "address.subtitle": "ما به این نیاز داریم تا پوشش بیمه شما را تأیید کنیم و دولاها را در منطقه شما پیدا کنیم.",
      "address.street": "آدرس خیابان",
      "address.streetPlaceholder": "شروع به تایپ کنید تا آدرس خود را جستجو کنید...",
      "address.city": "شهر",
      "address.cityPlaceholder": "شهر",
      "address.state": "ایالت",
      "address.zip": "کد پستی",
      "address.zipPlaceholder": "کد پستی",
      "address.statePlaceholder": "انتخاب کنید",
      
      // Step 4
      "careLocation.birthTitle": "کجا قصد دارید زایمان کنید؟",
      "careLocation.birthSubtitle": "چه در خانه، در شفاخانه یا جای دیگری - دانستن این به ما کمک می کند بهتر از شما حمایت کنیم.",
      "careLocation.abortionTitle": "مراقبت شما کجا انجام می شود؟",
      "careLocation.abortionSubtitle": "چه برنامه بازدید در کلینیک، مصرف قرص در خانه یا در حال فهمیدن چیزها باشید - تنها نیستید. ما اینجا هستیم تا هر کجا که هستید با شما ملاقات کنیم.",
      "careLocation.postpartumTitle": "در حال حاضر بیشتر وقت خود را کجا می گذرانید؟",
      "careLocation.postpartumSubtitle": "خانه، اقامت با خانواده، جای دیگر - این به ما کمک می کند بفهمیم چگونه بهترین حمایت را از بهبودی و ریتم شما ارائه دهیم.",
      "careLocation.lossTitle": "در حال حاضر بیشتر وقت خود را کجا می گذرانید؟",
      "careLocation.lossSubtitle": "خانه، اقامت با خانواده، جای دیگر - این به ما کمک می کند بفهمیم چگونه در این زمان سخت بهترین حمایت را از شما ارائه دهیم.",
      "careLocation.location": "محل",
      "careLocation.placeholder": "جستجوی مکان...",
      "careLocation.hint": "شروع به تایپ کنید تا مکان های نزدیک خود را جستجو کنید",
      "careLocation.unknown": "هنوز نمی دانم",
      "careLocation.unknownCheckbox": "هنوز نمی دانم",
      "careLocation.notes": "یادداشت ها (اختیاری)",
      "careLocation.notesLabel": "یادداشت ها (اختیاری)",
      "careLocation.notesPlaceholder": "جزئیات مربوط به محل خود را اضافه کنید",
      
      // Step 5
      "dates.title": "در مورد خودتان به ما بگویید",
      "dates.dob": "تاریخ تولد شما",
      "dates.ageComplianceUnder12Title": "از تماس شما متشکریم.",
      "dates.ageComplianceUnder12Text": "ما می خواهیم مطمئن شویم که نوع مناسب حمایت را دریافت می کنید - و اینکه برای سن شما ایمن و مناسب است. یکی از اعضای تیم مراقبت ما مستقیماً با شما تماس خواهد گرفت.",
      "dates.ageComplianceUnder12Title": "از تماس شما متشکریم.",
      "dates.ageComplianceUnder12Text": "ما می خواهیم مطمئن شویم که نوع مناسب حمایت را دریافت می کنید - و اینکه برای سن شما ایمن و مناسب است. یکی از اعضای تیم مراقبت ما مستقیماً با شما تماس خواهد گرفت.",
      "dates.ageComplianceMinorTitle": "تشکر، معلومات شما را دریافت کردیم.",
      "dates.ageComplianceMinorText": "فقط بدانید، در کالیفرنیا می توانید در مورد انواع خاصی از مراقبت تصمیم بگیرید و ما اینجا هستیم تا از شما حمایت کنیم - کاملاً و خصوصی.",
      "dates.ageComplianceMinorHelp": "اگر زمانی برای درک حقوق خود به کمک نیاز داشتید، می‌توانیم شما را به کسی وصل کنیم که بتواند شما را رهنمایی کند.",
      "dates.ageComplianceGenericMinor": "ما می‌خواهیم مطمئن شویم که حمایت مناسب را دریافت می‌کنید. یکی از اعضای تیم مراقبت ما قضیه شما را به دقت بررسی خواهد کرد.",
      "dates.submit": "ارسال معلومات",
      "dates.birthDueDate": "نوزادتان چه موقع به دنیا می آید؟",
      "dates.abortionDate": "اولین روز آخرین دوره شما چه موقع بود - یا می دانید چقدر از حاملگیتان گذشته؟",
      "dates.abortionSkip": "(در صورت تمایل می توانید رد کنید)",
      "dates.lossDate": "اگر راحت هستید، سقط جنین چه موقع اتفاق افتاد؟",
      "dates.lossSkip": "(می توانید این را رد کنید)",
      "dates.postpartumDate": "نوزادتان چه موقع به دنیا آمد؟",
      "dates.dobLabel": "تاریخ تولد شما چیست؟",

      "careType.birth.title": "ما دوست داریم شما را بهتر بشناسیم — مراقبت از شما شخصی است، و شما هم همینطور.",
      "careType.birth.dateLabel": "نوزادتان چه موقع به دنیا می آید؟",
      "careType.birth.dateSubtitle": "اگر هنوز مطمئن نیستید، فقط بهترین تخمین خود را بدهید.",

      "careType.abortion.title": "ممنون که اینجا هستید. راحتی و امنیت شما برای ما مهم است.",
      "careType.abortion.dateLabel": "اگر مایل به اشتراک‌گذاری هستید، اولین روز آخرین قاعدگی شما کی بود — یا می‌دانید چقدر از بارداری‌تان گذشته است؟",
      "careType.abortion.dateSubtitle": "(این به ما کمک می کند تا جدول زمانی مراقبت شما را بهتر درک کنیم. اگر ترجیح می دهید می توانید از این مرحله بگذرید.)",

      "careType.loss.title": "ما بسیار متاسفیم که شما این فقدان را تجربه کرده اید. شما اینجا تنها نیستید.",
      "careType.loss.dateLabel": "اگر راحت هستید، دوست دارید بگویید سقط جنین چه زمانی اتفاق افتاده است؟",
      "careType.loss.dateSubtitle": "(اگر در حال حاضر احساس می کنید خیلی حساس است، می توانید از این کار صرف نظر کنید.)",

      "careType.postpartum.title": "ممنون که این بخش از سفر خود را با ما به اشتراک گذاشتید — ما اکنون اینجا برای شما هستیم، نه فقط قبل از آن.",
      "careType.postpartum.dateLabel": "نوزادتان چه موقع به دنیا آمد؟",
      "careType.postpartum.dateSubtitle": "(این فقط به ما کمک می کند بفهمیم کجای جدول زمانی بهبودی و حمایت خود هستید.)",
      
      // Step 6
      "insurance.checkTitle": "آیا می خواهید ما بررسی کنیم که آیا بیمه شما مزایای دولا را پوشش می دهد؟",
      "insurance.checkSubtitle": "بسیاری از پلان های بیمه، از جمله Medi-Cal، خدمات دولا را بدون هزینه برای شما پوشش می دهند.",
      "insurance.yes": "بله، پوشش من را بررسی کنید",
      "insurance.no": "نه، خودم پرداخت می کنم",
      
      // Step 7
      "insurance.detailsTitle": "لطفاً جزئیات بیمه صحی خود را در زیر اضافه کنید",
      "insurance.detailsSubtitle": "این مرحله اختیاری است، اما به ما کمک می کند پوشش شما را سریعتر تأیید کنیم.",
      "insurance.plansTitle": "ما پلان های صحی اصلی از جمله موارد زیر را قبول می کنیم:",
      "insurance.provider": "ارائه دهنده بیمه",
      "insurance.providerPlaceholder": "ارائه دهنده خود را انتخاب کنید",
      "insurance.other": "دیگر (لطفاً مشخص کنید)",
      "insurance.otherPlaceholder": "نام ارائه دهنده بیمه خود را وارد کنید",
      "insurance.coverage": "مشاهده جزئیات پوشش معمولی",
      "insurance.coverageToggle": "مشاهده جزئیات پوشش معمولی",
      "insurance.skip": "رد کردن این مرحله →",
      
      // Step 8
      "verification.title": "تأیید بیمه",
      "verification.subtitle": "لطفاً شماره عضویت خود را ارائه دهید یا جلوی کارت بیمه خود را آپلود کنید.",
      "verification.memberId": "شماره عضویت",
      "verification.memberIdPlaceholder": "شماره عضویت خود را وارد کنید",
      "verification.frontCard": "جلوی کارت",
      "verification.backCard": "پشت کارت (اختیاری)",
      "verification.uploadClick": "برای آپلود کلیک کنید",
      "verification.orDivider": "یا",
      
      // Step 9
      "verifying.title": "در حال تأیید مزایای شما...",
      "verifying.subtitle": "ما در حال بررسی پوشش شما برای خدمات دولا هستیم.",
      "success.title": "تبریک!",
      "success.subtitle": "شما برای مزایای دولا پوشش دارید!",
      "success.benefitsTitle": "این چیزی است که دریافت می کنید:",
      "success.benefit1": "تا 6 ملاقات قبل از زایمان با دولای خود",
      "success.benefit2": "حمایت مداوم در طول زائمان و تولد",
      "success.benefit3": "تا 3 ملاقات بعد از زایمان بعد از تولد",
      "success.benefit4": "پشتیبانی تلفنی و پیامکی 24 ساعته در طول سفر شما",
      
      // Step 10
      "services.title": "به چه خدماتی علاقه مند هستید؟",
      "services.subtitle": "همه موارد قابل اجرا را انتخاب کنید",
      "services.prenatal": "حمایت قبل از زایمان",
      "services.labor": "حمایت زایمان و تولد",
      "services.postpartum": "مراقبت بعد از زایمان",
      "services.lactation": "حمایت شیردهی",
      "services.mental": "حمایت صحت روانی",
      "services.nutrition": "راهنمایی تغذیه",
      "services.recovery": "برنامه‌ریزی بهبودی",
      "services.newbornCare": "آموزش مراقبت از نوزاد",
      "services.sleepSupport": "حمایت خواب",
      "services.returnToWork": "برنامه‌ریزی بازگشت به کار",
      "services.postpartumRecovery": "حمایت بهبودی بعد از زایمان",
      "services.emotionalLoss": "حمایت عاطفی در طول از دست دادن",
      "services.hospitalAccompaniment": "همراهی شفاخانه‌ای",
      "services.griefCounseling": "ارجاع مشاوره عزاداری",
      "services.returnToWorkSupport": "حمایت بازگشت به کار",
      "services.preProcedure": "حمایت قبل از روند",
      "services.procedureAccompaniment": "همراهی در روند",
      "services.postProcedureCare": "مراقبت بعد از روند",
      "services.emotionalSupport": "حمایت عاطفی",
      "services.preferences": "در یک دولا به دنبال چه چیزی هستید؟",
      "services.preferencesPlaceholder": "به ما بگویید چه چیزی برای شما مهم است...",
      "services.submit": "ادامه به پورتال مراقبت →",
      
      // Navigation
      "nav.back": "← بازگشت",
      "nav.continue": "ادامه →",
      "nav.continueBasic": "ادامه",
      
      // Common
      "common.loading": "در حال بارگذاری...",
      "common.step": "مرحله",
      "common.of": "از",
      "common.andOr": "و/یا",
      "common.clear": "پاک کردن"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
