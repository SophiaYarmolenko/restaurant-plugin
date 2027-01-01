import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type Lang = 'en' | 'ua' | 'pl';

const translations: Record<string, Record<Lang, string>> = {
  // ── Sidebar / Layout ──────────────────────────────────────────────
  'nav.dashboard': { en: 'Dashboard', ua: 'Панель керування', pl: 'Panel sterowania' },
  'nav.profile': { en: 'Public restaurant profile', ua: 'Публічний профіль ресторану', pl: 'Publiczny profil restauracji' },
  'nav.menu': { en: 'Menu', ua: 'Меню', pl: 'Menu' },
  'nav.discounts': { en: 'Discounts', ua: 'Знижки', pl: 'Zniżki' },
  'nav.loyalty': { en: 'Loyalty', ua: 'Лояльність', pl: 'Lojalność' },
  'nav.analytics': { en: 'Analytics', ua: 'Аналітика', pl: 'Analityka' },
  'nav.billing': { en: 'Billing', ua: 'Оплата', pl: 'Płatności' },
  'nav.logout': { en: 'Log out', ua: 'Вийти', pl: 'Wyloguj się' },
  'sidebar.expand': { en: 'Expand sidebar', ua: 'Розгорнути бічну панель', pl: 'Rozwiń panel boczny' },
  'sidebar.collapse': { en: 'Collapse sidebar', ua: 'Згорнути бічну панель', pl: 'Zwiń panel boczny' },

  // ── Setup / Login page ────────────────────────────────────────────
  'setup.welcome': { en: 'Welcome', ua: 'Ласкаво просимо', pl: 'Witamy' },
  'setup.manageRestaurant': { en: "Manage your restaurant on Enjoy's.", ua: "Керуйте своїм рестораном на Enjoy's.", pl: "Zarządzaj swoją restauracją na Enjoy's." },
  'setup.login': { en: 'Log in', ua: 'Увійти', pl: 'Zaloguj się' },
  'setup.signUpGoogle': { en: 'Sign up with Google', ua: 'Зареєструватися через Google', pl: 'Zarejestruj się przez Google' },
  'setup.continue': { en: 'Continue', ua: 'Продовжити', pl: 'Kontynuuj' },
  'setup.back': { en: 'Back', ua: 'Назад', pl: 'Wstecz' },
  'setup.checkingAccount': { en: 'Checking your account...', ua: 'Перевіряємо ваш акаунт...', pl: 'Sprawdzamy Twoje konto...' },
  'setup.signedInAs': { en: 'Signed in as', ua: 'Ви увійшли як', pl: 'Zalogowano jako' },
  'setup.change': { en: 'Change', ua: 'Змінити', pl: 'Zmień' },
  'setup.registerTitle': { en: 'Register your restaurant', ua: 'Зареєструйте свій ресторан', pl: 'Zarejestruj swoją restaurację' },
  'setup.registerSubtitle': { en: 'Tell us about yourself and your restaurant.', ua: 'Розкажіть нам про себе та свій ресторан.', pl: 'Opowiedz nam o sobie i swojej restauracji.' },
  'setup.yourName': { en: 'Your name', ua: "Ваше ім'я", pl: 'Twoje imię' },
  'setup.restaurantName': { en: 'Restaurant name', ua: 'Назва ресторану', pl: 'Nazwa restauracji' },
  'setup.phoneNumber': { en: 'Phone number', ua: 'Номер телефону', pl: 'Numer telefonu' },
  'setup.submit': { en: 'Submit', ua: 'Надіслати', pl: 'Wyślij' },
  'setup.goBack': { en: 'Go back', ua: 'Назад', pl: 'Wróć' },
  'setup.thankYou': { en: 'Thank you!', ua: 'Дякуємо!', pl: 'Dziękujemy!' },
  'setup.contactSoon': { en: 'We will contact you soon to finish setting up your account.', ua: 'Ми зв\'яжемося з вами найближчим часом, щоб завершити налаштування акаунту.', pl: 'Wkrótce skontaktujemy się z Tobą, aby dokończyć konfigurację konta.' },
  'setup.contactSoonShort': { en: 'We will contact you soon.', ua: 'Ми зв\'яжемося з вами найближчим часом.', pl: 'Wkrótce się z Tobą skontaktujemy.' },
  'setup.backToSignIn': { en: 'Back to sign in', ua: 'Повернутися до входу', pl: 'Powrót do logowania' },
  'setup.heroTitle': { en: 'Reach thousands of hungry customers.', ua: 'Доступ до тисяч голодних клієнтів.', pl: 'Dotrzesz do tysięcy głodnych klientów.' },
  'setup.heroSubtitle': { en: 'Set up your restaurant profile in minutes. Build your menu, run discounts, reward regulars.', ua: 'Налаштуйте профіль ресторану за лічені хвилини. Створіть меню, запускайте знижки, заохочуйте постійних клієнтів.', pl: 'Skonfiguruj profil restauracji w kilka minut. Stwórz menu, uruchamiaj zniżki, nagradzaj stałych klientów.' },
  'setup.partneredWith': { en: 'Already partnered with 240 places across Poland', ua: 'Вже 240 партнерів по всій Польщі', pl: 'Już 240 partnerów w całej Polsce' },
  'setup.signInFailed': { en: 'Sign-in failed. Please try again.', ua: 'Помилка входу. Спробуйте ще раз.', pl: 'Logowanie nie powiodło się. Spróbuj ponownie.' },
  'setup.validEmail': { en: 'Please enter a valid email address.', ua: 'Введіть дійсну адресу електронної пошти.', pl: 'Wprowadź prawidłowy adres e-mail.' },
  'setup.enterName': { en: 'Please enter your name.', ua: "Введіть ваше ім'я.", pl: 'Wprowadź swoje imię.' },
  'setup.enterRestaurantName': { en: 'Please enter your restaurant name.', ua: 'Введіть назву ресторану.', pl: 'Wprowadź nazwę restauracji.' },
  'setup.enterPhone': { en: 'Please enter a phone number.', ua: 'Введіть номер телефону.', pl: 'Wprowadź numer telefonu.' },
  'setup.registrationFailed': { en: 'Registration failed. Please try again.', ua: 'Реєстрація не вдалася. Спробуйте ще раз.', pl: 'Rejestracja nie powiodła się. Spróbuj ponownie.' },

  // ── Dashboard ─────────────────────────────────────────────────────
  'dashboard.title': { en: 'Dashboard', ua: 'Панель керування', pl: 'Panel sterowania' },
  'dashboard.viewAnalytics': { en: 'View detailed analytics', ua: 'Переглянути детальну аналітику', pl: 'Zobacz szczegółową analitykę' },
  'dashboard.profileViews': { en: 'Profile views', ua: 'Перегляди профілю', pl: 'Wyświetlenia profilu' },
  'dashboard.qrScans': { en: 'QR scans', ua: 'QR сканування', pl: 'Skanowania QR' },
  'dashboard.menuOpens': { en: 'Menu opens', ua: 'Відкриття меню', pl: 'Otwarcia menu' },
  'dashboard.last30days': { en: 'Last 30 days', ua: 'Останні 30 днів', pl: 'Ostatnie 30 dni' },
  'dashboard.activeDiscounts': { en: 'Active discounts', ua: 'Активні знижки', pl: 'Aktywne zniżki' },
  'dashboard.current': { en: 'Current', ua: 'Поточні', pl: 'Bieżące' },
  'dashboard.discounts': { en: 'Discounts', ua: 'Знижки', pl: 'Zniżki' },
  'dashboard.manageAll': { en: 'Manage all', ua: 'Керувати всіма', pl: 'Zarządzaj wszystkimi' },
  'dashboard.noDiscounts': { en: 'No discounts yet', ua: 'Знижок ще немає', pl: 'Brak zniżek' },
  'dashboard.createFirstOffer': { en: 'Create your first offer', ua: 'Створіть свою першу пропозицію', pl: 'Stwórz swoją pierwszą ofertę' },
  'dashboard.active': { en: 'Active', ua: 'Активна', pl: 'Aktywna' },
  'dashboard.inactive': { en: 'Inactive', ua: 'Неактивна', pl: 'Nieaktywna' },
  'dashboard.topDishes': { en: 'Top dishes', ua: 'Найпопулярніші страви', pl: 'Najpopularniejsze dania' },
  'dashboard.viewMenu': { en: 'View menu', ua: 'Переглянути меню', pl: 'Zobacz menu' },

  // ── Profile ───────────────────────────────────────────────────────
  'profile.title': { en: 'Public restaurant profile', ua: 'Публічний профіль ресторану', pl: 'Publiczny profil restauracji' },
  'profile.subtitle': { en: "What members see on the app's main screen. Changes are live immediately.", ua: 'Те, що бачать учасники на головному екрані додатку. Зміни набувають чинності негайно.', pl: 'Co widzą użytkownicy na głównym ekranie aplikacji. Zmiany są widoczne natychmiast.' },
  'profile.saveChanges': { en: 'Save changes', ua: 'Зберегти зміни', pl: 'Zapisz zmiany' },
  'profile.basics': { en: 'Basics', ua: 'Основне', pl: 'Podstawy' },
  'profile.restaurantName': { en: 'Restaurant name', ua: 'Назва ресторану', pl: 'Nazwa restauracji' },
  'profile.currency': { en: 'Currency', ua: 'Валюта', pl: 'Waluta' },
  'profile.type': { en: 'Type', ua: 'Тип', pl: 'Typ' },
  'profile.addType': { en: 'Add type', ua: 'Додати тип', pl: 'Dodaj typ' },
  'profile.address': { en: 'Address', ua: 'Адреса', pl: 'Adres' },
  'profile.street': { en: 'Street', ua: 'Вулиця', pl: 'Ulica' },
  'profile.building': { en: 'Building / unit', ua: 'Будинок / корпус', pl: 'Budynek / lokal' },
  'profile.city': { en: 'City', ua: 'Місто', pl: 'Miasto' },
  'profile.postCode': { en: 'Post code', ua: 'Поштовий індекс', pl: 'Kod pocztowy' },
  'profile.country': { en: 'Country', ua: 'Країна', pl: 'Kraj' },
  'profile.mapsLink': { en: 'Link to Google Maps', ua: 'Посилання на Google Maps', pl: 'Link do Google Maps' },
  'profile.contactInfo': { en: 'Contact information', ua: 'Контактна інформація', pl: 'Dane kontaktowe' },
  'profile.contactSubtitle': { en: 'Shown in the "Contact" tab on your app page.', ua: 'Відображається на вкладці "Контакти" вашої сторінки в додатку.', pl: 'Wyświetlane w zakładce "Kontakt" na stronie w aplikacji.' },
  'profile.addContact': { en: 'Add contact method', ua: 'Додати спосіб зв\'язку', pl: 'Dodaj metodę kontaktu' },
  'profile.website': { en: 'Website', ua: 'Веб-сайт', pl: 'Strona internetowa' },
  'profile.socialMedia': { en: 'Social media', ua: 'Соціальні мережі', pl: 'Media społecznościowe' },
  'profile.addSocial': { en: 'Add social network', ua: 'Додати соціальну мережу', pl: 'Dodaj sieć społecznościową' },
  'profile.coverPhoto': { en: 'Cover photo', ua: 'Фото обкладинки', pl: 'Zdjęcie okładki' },
  'profile.coverPhotoSubtitle': { en: 'Shown at the top of your card and page.', ua: 'Відображається вгорі вашої картки та сторінки.', pl: 'Wyświetlane na górze Twojej karty i strony.' },
  'profile.noCoverPhoto': { en: 'No cover photo', ua: 'Немає фото обкладинки', pl: 'Brak zdjęcia okładki' },
  'profile.reposition': { en: 'Reposition', ua: 'Перемістити', pl: 'Zmień pozycję' },
  'profile.remove': { en: 'Remove', ua: 'Видалити', pl: 'Usuń' },
  'profile.uploading': { en: 'Uploading...', ua: 'Завантаження...', pl: 'Przesyłanie...' },
  'profile.dropPhoto': { en: 'Drop a new photo here', ua: 'Перетягніть нове фото сюди', pl: 'Upuść nowe zdjęcie tutaj' },
  'profile.jpgOrPng': { en: 'JPG or PNG \u00b7 min 1200\u00d7800', ua: 'JPG або PNG \u00b7 мін 1200\u00d7800', pl: 'JPG lub PNG \u00b7 min 1200\u00d7800' },
  'profile.workingHours': { en: 'Working hours', ua: 'Графік роботи', pl: 'Godziny pracy' },
  'profile.closedAllDay': { en: 'Closed all day', ua: 'Зачинено весь день', pl: 'Zamknięte cały dzień' },
  'profile.open': { en: 'Open', ua: 'Відкрито', pl: 'Otwarte' },
  'profile.closed': { en: 'Closed', ua: 'Зачинено', pl: 'Zamknięte' },
  'profile.holidays': { en: 'Holidays & special days', ua: 'Свята та особливі дні', pl: 'Święta i dni specjalne' },
  'profile.holidaysSubtitle': { en: 'These override the weekly hours on their date.', ua: 'Ці дні перевизначають тижневий графік.', pl: 'Te dni zastępują tygodniowy harmonogram.' },
  'profile.addSpecialDay': { en: 'Add special day', ua: 'Додати особливий день', pl: 'Dodaj dzień specjalny' },
  'profile.noSpecialDays': { en: 'No special days yet \u2014 add Christmas Eve, New Year or a private event.', ua: 'Ще немає особливих днів \u2014 додайте Святвечір, Новий рік або приватну подію.', pl: 'Brak dni specjalnych \u2014 dodaj Wigilię, Nowy Rok lub prywatne wydarzenie.' },
  'profile.occasion': { en: 'Occasion', ua: 'Подія', pl: 'Okazja' },
  'profile.profileSaved': { en: 'Profile saved', ua: 'Профіль збережено', pl: 'Profil zapisany' },
  'profile.allChangesSaved': { en: 'All changes saved', ua: 'Всі зміни збережено', pl: 'Wszystkie zmiany zapisane' },
  'profile.repositionCover': { en: 'Reposition cover', ua: 'Перемістити обкладинку', pl: 'Zmień pozycję okładki' },
  'profile.dragToReposition': { en: 'Drag the photo to choose what stays in frame.', ua: 'Перетягніть фото, щоб обрати, що залишиться у кадрі.', pl: 'Przeciągnij zdjęcie, aby wybrać co zostanie w kadrze.' },
  'profile.dragInstruction': { en: 'Drag to reposition', ua: 'Перетягніть для зміни позиції', pl: 'Przeciągnij, aby zmienić pozycję' },
  'profile.zoom': { en: 'Zoom', ua: 'Масштаб', pl: 'Powiększenie' },
  'profile.howItCrops': { en: 'How it crops in the app', ua: 'Як це обрізається в додатку', pl: 'Jak jest przycinane w aplikacji' },
  'profile.cardInFeed': { en: 'Card in the feed', ua: 'Картка у стрічці', pl: 'Karta w kanale' },
  'profile.pageHeader': { en: 'Page header', ua: 'Заголовок сторінки', pl: 'Nagłówek strony' },
  'profile.resetToCentre': { en: 'Reset to centre', ua: 'Скинути до центру', pl: 'Resetuj do środka' },
  'profile.cancel': { en: 'Cancel', ua: 'Скасувати', pl: 'Anuluj' },
  'profile.savePosition': { en: 'Save position', ua: 'Зберегти позицію', pl: 'Zapisz pozycję' },
  'profile.uploadFailed': { en: 'Upload failed. Max 10 MB, JPEG/PNG/WebP only.', ua: 'Помилка завантаження. Макс. 10 МБ, лише JPEG/PNG/WebP.', pl: 'Przesyłanie nie powiodło się. Maks. 10 MB, tylko JPEG/PNG/WebP.' },
  'profile.coverPhotoUpdated': { en: 'Cover photo updated!', ua: 'Фото обкладинки оновлено!', pl: 'Zdjęcie okładki zaktualizowane!' },
  'profile.holidayDeleted': { en: 'Holiday deleted', ua: 'Свято видалено', pl: 'Dzień specjalny usunięty' },

  // ── Days of the week ──────────────────────────────────────────────
  'day.monday': { en: 'Monday', ua: 'Понеділок', pl: 'Poniedziałek' },
  'day.tuesday': { en: 'Tuesday', ua: 'Вівторок', pl: 'Wtorek' },
  'day.wednesday': { en: 'Wednesday', ua: 'Середа', pl: 'Środa' },
  'day.thursday': { en: 'Thursday', ua: 'Четвер', pl: 'Czwartek' },
  'day.friday': { en: 'Friday', ua: "П'ятниця", pl: 'Piątek' },
  'day.saturday': { en: 'Saturday', ua: 'Субота', pl: 'Sobota' },
  'day.sunday': { en: 'Sunday', ua: 'Неділя', pl: 'Niedziela' },

  // ── Menu page ─────────────────────────────────────────────────────
  'menu.title': { en: 'Menu', ua: 'Меню', pl: 'Menu' },
  'menu.categories': { en: 'Categories', ua: 'Категорії', pl: 'Kategorie' },
  'menu.addCategory': { en: 'Add category', ua: 'Додати категорію', pl: 'Dodaj kategorię' },
  'menu.newCategoryName': { en: 'New category name', ua: 'Назва нової категорії', pl: 'Nazwa nowej kategorii' },
  'menu.addDish': { en: 'Add dish', ua: 'Додати страву', pl: 'Dodaj danie' },
  'menu.nothingInCategory': { en: 'Nothing in {name} yet', ua: 'У {name} ще нічого немає', pl: 'Nic jeszcze w {name}' },
  'menu.addFirstDish': { en: 'Add your first dish and it will appear in the app instantly.', ua: 'Додайте свою першу страву, і вона з\'явиться в додатку миттєво.', pl: 'Dodaj swoje pierwsze danie, a pojawi się w aplikacji natychmiast.' },
  'menu.editDish': { en: 'Edit dish', ua: 'Редагувати страву', pl: 'Edytuj danie' },
  'menu.newDish': { en: 'New dish', ua: 'Нова страва', pl: 'Nowe danie' },
  'menu.addPhoto': { en: 'Add photo', ua: 'Додати фото', pl: 'Dodaj zdjęcie' },
  'menu.name': { en: 'Name', ua: 'Назва', pl: 'Nazwa' },
  'menu.shortDescription': { en: 'Short description', ua: 'Короткий опис', pl: 'Krótki opis' },
  'menu.shownInMenuList': { en: 'shown in the menu list', ua: 'відображається у списку меню', pl: 'wyświetlany na liście menu' },
  'menu.brieflyDescribe': { en: 'Briefly describe the dish', ua: 'Коротко опишіть страву', pl: 'Krótko opisz danie' },
  'menu.fullDescription': { en: 'Full description', ua: 'Повний опис', pl: 'Pełny opis' },
  'menu.shownOnDishPage': { en: 'shown on the dish page', ua: 'відображається на сторінці страви', pl: 'wyświetlany na stronie dania' },
  'menu.detailedDescription': { en: 'Detailed description with ingredients, preparation...', ua: 'Детальний опис з інгредієнтами, приготуванням...', pl: 'Szczegółowy opis ze składnikami, przygotowaniem...' },
  'menu.price': { en: 'Price', ua: 'Ціна', pl: 'Cena' },
  'menu.category': { en: 'Category', ua: 'Категорія', pl: 'Kategoria' },
  'menu.selectCategory': { en: 'Select category', ua: 'Обрати категорію', pl: 'Wybierz kategorię' },
  'menu.calories': { en: 'Calories', ua: 'Калорії', pl: 'Kalorie' },
  'menu.weightVolume': { en: 'Weight / volume', ua: 'Вага / об\'єм', pl: 'Waga / objętość' },
  'menu.labels': { en: 'Labels', ua: 'Мітки', pl: 'Etykiety' },
  'menu.allergens': { en: 'Allergens', ua: 'Алергени', pl: 'Alergeny' },
  'menu.allergensPlaceholder': { en: 'gluten, dairy, nuts, eggs, soy...', ua: 'глютен, молочні, горіхи, яйця, соя...', pl: 'gluten, nabiał, orzechy, jaja, soja...' },
  'menu.deleteDish': { en: 'Delete dish', ua: 'Видалити страву', pl: 'Usuń danie' },
  'menu.cancel': { en: 'Cancel', ua: 'Скасувати', pl: 'Anuluj' },
  'menu.saveDish': { en: 'Save dish', ua: 'Зберегти страву', pl: 'Zapisz danie' },
  'menu.goTo': { en: 'Go to', ua: 'Перейти', pl: 'Przejdź' },
  'menu.deleteCategory': { en: 'Delete this category and all its dishes?', ua: 'Видалити цю категорію та всі її страви?', pl: 'Usunąć tę kategorię i wszystkie jej dania?' },
  'menu.deleteDishConfirm': { en: 'Delete this dish?', ua: 'Видалити цю страву?', pl: 'Usunąć to danie?' },
  'menu.allergenSingular': { en: 'allergen', ua: 'алерген', pl: 'alergen' },
  'menu.allergenPlural': { en: 'allergens', ua: 'алергени', pl: 'alergeny' },

  // ── Discounts page ────────────────────────────────────────────────
  'discounts.title': { en: 'Discounts', ua: 'Знижки', pl: 'Zniżki' },
  'discounts.createDiscount': { en: 'Create discount', ua: 'Створити знижку', pl: 'Utwórz zniżkę' },
  'discounts.searchPlaceholder': { en: 'Search discounts by name', ua: 'Шукати знижки за назвою', pl: 'Szukaj zniżek po nazwie' },
  'discounts.all': { en: 'All', ua: 'Всі', pl: 'Wszystkie' },
  'discounts.active': { en: 'Active', ua: 'Активні', pl: 'Aktywne' },
  'discounts.inactive': { en: 'Inactive', ua: 'Неактивні', pl: 'Nieaktywne' },
  'discounts.noDiscounts': { en: 'No discounts yet', ua: 'Знижок ще немає', pl: 'Brak zniżek' },
  'discounts.createFirstOffer': { en: 'Create your first offer and it will appear in the app instantly.', ua: 'Створіть свою першу пропозицію, і вона з\'явиться в додатку миттєво.', pl: 'Utwórz swoją pierwszą ofertę, a pojawi się w aplikacji natychmiast.' },
  'discounts.createFirstDiscount': { en: 'Create your first discount', ua: 'Створіть свою першу знижку', pl: 'Utwórz swoją pierwszą zniżkę' },
  'discounts.scans': { en: 'scans', ua: 'сканувань', pl: 'skanowań' },
  'discounts.items': { en: 'items', ua: 'позицій', pl: 'pozycji' },
  'discounts.entireMenu': { en: 'Entire menu', ua: 'Все меню', pl: 'Całe menu' },
  'discounts.freeItem': { en: 'Free item', ua: 'Безкоштовна позиція', pl: 'Darmowa pozycja' },
  'discounts.alwaysActive': { en: 'Always active', ua: 'Завжди активна', pl: 'Zawsze aktywna' },
  'discounts.recurring': { en: 'Recurring', ua: 'Повторювана', pl: 'Cykliczna' },
  'discounts.editDiscount': { en: 'Edit discount', ua: 'Редагувати знижку', pl: 'Edytuj zniżkę' },
  'discounts.newDiscount': { en: 'New discount', ua: 'Нова знижка', pl: 'Nowa zniżka' },
  'discounts.name': { en: 'Name', ua: 'Назва', pl: 'Nazwa' },
  'discounts.shortDescription': { en: 'Short description', ua: 'Короткий опис', pl: 'Krótki opis' },
  'discounts.shownOnCard': { en: 'shown on the discount card', ua: 'відображається на картці знижки', pl: 'wyświetlany na karcie zniżki' },
  'discounts.shortDescPlaceholder': { en: 'One line the customer sees on the card', ua: 'Один рядок, який бачить клієнт на картці', pl: 'Jedna linia widoczna na karcie dla klienta' },
  'discounts.fullDescription': { en: 'Full description', ua: 'Повний опис', pl: 'Pełny opis' },
  'discounts.shownWhenOpened': { en: 'shown when the discount is opened', ua: 'відображається при відкритті знижки', pl: 'wyświetlany po otwarciu zniżki' },
  'discounts.fullDescPlaceholder': { en: "Terms, what's included, anything a guest should know before showing the QR.", ua: 'Умови, що входить, все, що гість повинен знати перед показом QR.', pl: 'Warunki, co jest zawarte, wszystko co gość powinien wiedzieć przed pokazaniem QR.' },
  'discounts.discountType': { en: 'Discount type', ua: 'Тип знижки', pl: 'Typ zniżki' },
  'discounts.percentage': { en: 'Percentage (%)', ua: 'Відсоток (%)', pl: 'Procent (%)' },
  'discounts.fixedAmount': { en: 'Fixed amount (PLN)', ua: 'Фіксована сума (PLN)', pl: 'Stała kwota (PLN)' },
  'discounts.freeItemType': { en: 'Free item', ua: 'Безкоштовна позиція', pl: 'Darmowa pozycja' },
  'discounts.percentageLabel': { en: 'Percentage', ua: 'Відсоток', pl: 'Procent' },
  'discounts.amountLabel': { en: 'Amount', ua: 'Сума', pl: 'Kwota' },
  'discounts.schedule': { en: 'Schedule', ua: 'Розклад', pl: 'Harmonogram' },
  'discounts.recurringLabel': { en: 'Recurring', ua: 'Повторювана', pl: 'Cykliczna' },
  'discounts.recurringHint': { en: 'Repeats every week on selected days & times.', ua: 'Повторюється щотижня у вибрані дні та години.', pl: 'Powtarza się co tydzień w wybrane dni i godziny.' },
  'discounts.oneTime': { en: 'One-time', ua: 'Одноразова', pl: 'Jednorazowa' },
  'discounts.oneTimeHint': { en: 'Runs between specific start & end dates.', ua: 'Діє між конкретними датами початку та закінчення.', pl: 'Obowiązuje między konkretnymi datami rozpoczęcia i zakończenia.' },
  'discounts.repeatsOn': { en: 'Repeats on', ua: 'Повторюється', pl: 'Powtarza się' },
  'discounts.timeIntervals': { en: 'Time intervals', ua: 'Часові інтервали', pl: 'Przedziały czasowe' },
  'discounts.addTimeInterval': { en: 'Add time interval', ua: 'Додати часовий інтервал', pl: 'Dodaj przedział czasowy' },
  'discounts.starts': { en: 'Starts', ua: 'Початок', pl: 'Początek' },
  'discounts.ends': { en: 'Ends', ua: 'Кінець', pl: 'Koniec' },
  'discounts.appliesTo': { en: 'Applies to', ua: 'Застосовується до', pl: 'Dotyczy' },
  'discounts.customerTypes': { en: 'Customer types', ua: 'Типи клієнтів', pl: 'Typy klientów' },
  'discounts.appliesToEntireMenu': { en: 'Applies to the entire menu', ua: 'Застосовується до всього меню', pl: 'Dotyczy całego menu' },
  'discounts.turnOffToPick': { en: 'Turn off to pick individual dishes.', ua: 'Вимкніть, щоб обрати окремі страви.', pl: 'Wyłącz, aby wybrać poszczególne dania.' },
  'discounts.searchByDish': { en: 'Search by dish', ua: 'Шукати за стравою', pl: 'Szukaj po daniu' },
  'discounts.ofSelected': { en: 'of', ua: 'з', pl: 'z' },
  'discounts.selected': { en: 'selected', ua: 'обрано', pl: 'wybranych' },
  'discounts.noMatch': { en: 'No categories match', ua: 'Категорії не знайдено', pl: 'Brak pasujących kategorii' },
  'discounts.deleteDiscount': { en: 'Delete discount', ua: 'Видалити знижку', pl: 'Usuń zniżkę' },
  'discounts.cancel': { en: 'Cancel', ua: 'Скасувати', pl: 'Anuluj' },
  'discounts.saveDiscount': { en: 'Save discount', ua: 'Зберегти знижку', pl: 'Zapisz zniżkę' },
  'discounts.deleteConfirm': { en: 'Delete discount?', ua: 'Видалити знижку?', pl: 'Usunąć zniżkę?' },
  'discounts.cannotUndo': { en: 'This action cannot be undone.', ua: 'Цю дію неможливо скасувати.', pl: 'Tej akcji nie można cofnąć.' },
  'discounts.delete': { en: 'Delete', ua: 'Видалити', pl: 'Usuń' },
  'discounts.to': { en: 'to', ua: 'до', pl: 'do' },

  // ── Loyalty page ──────────────────────────────────────────────────
  'loyalty.title': { en: 'Loyalty', ua: 'Лояльність', pl: 'Lojalność' },
  'loyalty.subtitle': { en: 'One stamp per scanned visit. Rewards unlock automatically.', ua: 'Один штамп за кожне відскановане відвідування. Нагороди розблоковуються автоматично.', pl: 'Jeden stempel za każdą zeskanowaną wizytę. Nagrody odblokowują się automatycznie.' },
  'loyalty.enabled': { en: 'Enabled', ua: 'Увімкнено', pl: 'Włączone' },
  'loyalty.disabled': { en: 'Disabled', ua: 'Вимкнено', pl: 'Wyłączone' },
  'loyalty.milestones': { en: 'Milestones', ua: 'Етапи', pl: 'Kamienie milowe' },
  'loyalty.visit': { en: 'VISIT', ua: 'ВІЗИТ', pl: 'WIZYTA' },
  'loyalty.rewardDiscount': { en: 'Reward discount', ua: 'Знижка-нагорода', pl: 'Zniżka nagroda' },
  'loyalty.selectDiscount': { en: 'Select discount...', ua: 'Обрати знижку...', pl: 'Wybierz zniżkę...' },
  'loyalty.visitLabel': { en: 'Visit', ua: 'Візит', pl: 'Wizyta' },
  'loyalty.addMilestone': { en: 'Add milestone', ua: 'Додати етап', pl: 'Dodaj kamień milowy' },
  'loyalty.loyaltyOff': { en: 'Loyalty is off', ua: 'Лояльність вимкнена', pl: 'Lojalność jest wyłączona' },
  'loyalty.offDescription': { en: 'The loyalty card is hidden from guests in the app. Turn it on to start stamping visits and set your milestones.', ua: 'Картка лояльності прихована від гостей у додатку. Увімкніть її, щоб почати штампувати відвідування та встановити етапи.', pl: 'Karta lojalnościowa jest ukryta przed gośćmi w aplikacji. Włącz ją, aby zacząć stemplować wizyty i ustawić kamienie milowe.' },
  'loyalty.enableProgram': { en: 'Enable loyalty program', ua: 'Увімкнути програму лояльності', pl: 'Włącz program lojalnościowy' },
  'loyalty.deleteMilestone': { en: 'Delete this milestone?', ua: 'Видалити цей етап?', pl: 'Usunąć ten kamień milowy?' },

  // ── Analytics page ────────────────────────────────────────────────
  'analytics.title': { en: 'Analytics', ua: 'Аналітика', pl: 'Analityka' },
  'analytics.today': { en: 'Today', ua: 'Сьогодні', pl: 'Dzisiaj' },
  'analytics.last7days': { en: 'Last 7 days', ua: 'Останні 7 днів', pl: 'Ostatnie 7 dni' },
  'analytics.last30days': { en: 'Last 30 days', ua: 'Останні 30 днів', pl: 'Ostatnie 30 dni' },
  'analytics.custom': { en: 'Custom', ua: 'Довільний', pl: 'Niestandardowy' },
  'analytics.overview': { en: 'Overview', ua: 'Огляд', pl: 'Przegląd' },
  'analytics.discounts': { en: 'Discounts', ua: 'Знижки', pl: 'Zniżki' },
  'analytics.menu': { en: 'Menu', ua: 'Меню', pl: 'Menu' },
  'analytics.loyalty': { en: 'Loyalty', ua: 'Лояльність', pl: 'Lojalność' },
  'analytics.profileViews': { en: 'Restaurant profile views', ua: 'Перегляди профілю ресторану', pl: 'Wyświetlenia profilu restauracji' },
  'analytics.menuViews': { en: 'Menu views', ua: 'Перегляди меню', pl: 'Wyświetlenia menu' },
  'analytics.qrCodeUse': { en: 'QR code use', ua: 'Використання QR-коду', pl: 'Użycie kodu QR' },
  'analytics.profileViewsOverTime': { en: 'Profile views & menu opens over time', ua: 'Перегляди профілю та відкриття меню з часом', pl: 'Wyświetlenia profilu i otwarcia menu w czasie' },
  'analytics.profileViewsLegend': { en: 'Profile views', ua: 'Перегляди профілю', pl: 'Wyświetlenia profilu' },
  'analytics.menuViewsLegend': { en: 'Menu views', ua: 'Перегляди меню', pl: 'Wyświetlenia menu' },
  'analytics.qrScansLegend': { en: 'QR scans', ua: 'QR сканування', pl: 'Skanowania QR' },
  'analytics.noData': { en: 'No data available for the selected period', ua: 'Немає даних за обраний період', pl: 'Brak danych dla wybranego okresu' },
  'analytics.qrScansPerDiscount': { en: 'QR scans per discount', ua: 'QR сканування за знижкою', pl: 'Skanowania QR na zniżkę' },
  'analytics.discount': { en: 'Discount', ua: 'Знижка', pl: 'Zniżka' },
  'analytics.total': { en: 'Total', ua: 'Всього', pl: 'Łącznie' },
  'analytics.mostViewedDishes': { en: 'Most viewed dishes', ua: 'Найперегляданіші страви', pl: 'Najczęściej oglądane dania' },
  'analytics.views': { en: 'Views', ua: 'Перегляди', pl: 'Wyświetlenia' },
  'analytics.mostLikedDishes': { en: 'Most liked dishes', ua: 'Найпопулярніші страви', pl: 'Najbardziej lubiane dania' },
  'analytics.likes': { en: 'Likes', ua: 'Вподобання', pl: 'Polubienia' },
  'analytics.comingSoon': { en: 'Coming soon', ua: 'Скоро', pl: 'Wkrótce' },
  'analytics.loyaltyComingSoon': { en: 'Loyalty program analytics will appear here once the loyalty module is live.', ua: 'Аналітика програми лояльності з\'явиться тут, коли модуль лояльності буде запущено.', pl: 'Analityka programu lojalnościowego pojawi się tutaj po uruchomieniu modułu lojalności.' },
  'analytics.customRange': { en: 'Custom range', ua: 'Довільний діапазон', pl: 'Niestandardowy zakres' },
  'analytics.from': { en: 'From', ua: 'Від', pl: 'Od' },
  'analytics.to': { en: 'To', ua: 'До', pl: 'Do' },
  'analytics.pickStartDate': { en: 'Pick a start date', ua: 'Оберіть початкову дату', pl: 'Wybierz datę początkową' },
  'analytics.pickEndDate': { en: 'Pick an end date', ua: 'Оберіть кінцеву дату', pl: 'Wybierz datę końcową' },
  'analytics.selectDateRange': { en: 'Select a date range', ua: 'Оберіть діапазон дат', pl: 'Wybierz zakres dat' },
  'analytics.cancel': { en: 'Cancel', ua: 'Скасувати', pl: 'Anuluj' },
  'analytics.apply': { en: 'Apply', ua: 'Застосувати', pl: 'Zastosuj' },

  // ── Billing page ──────────────────────────────────────────────────
  'billing.title': { en: 'Billing', ua: 'Оплата', pl: 'Płatności' },
  'billing.currentPlan': { en: 'Current plan', ua: 'Поточний план', pl: 'Aktualny plan' },
  'billing.partner': { en: 'Partner', ua: 'Партнер', pl: 'Partner' },
  'billing.active': { en: 'ACTIVE', ua: 'АКТИВНИЙ', pl: 'AKTYWNY' },
  'billing.perMonth': { en: 'per month', ua: 'на місяць', pl: 'miesięcznie' },
  'billing.nextCharge': { en: 'Next charge on 1 February 2027', ua: 'Наступне списання 1 лютого 2027', pl: 'Następna opłata 1 lutego 2027' },
  'billing.deactivate': { en: 'Deactivate', ua: 'Деактивувати', pl: 'Dezaktywuj' },
  'billing.paymentMethod': { en: 'Payment method', ua: 'Спосіб оплати', pl: 'Metoda płatności' },
  'billing.noPaymentMethod': { en: 'No payment method yet', ua: 'Спосіб оплати ще не додано', pl: 'Brak metody płatności' },
  'billing.addPaymentHint': { en: 'Add one so your subscription keeps running without interruption.', ua: 'Додайте його, щоб ваша підписка продовжувала працювати без перебоїв.', pl: 'Dodaj jedną, aby Twoja subskrypcja działała bez przerwy.' },
  'billing.addPaymentMethod': { en: 'Add payment method', ua: 'Додати спосіб оплати', pl: 'Dodaj metodę płatności' },
  'billing.invoices': { en: 'Invoices', ua: 'Рахунки', pl: 'Faktury' },
  'billing.paid': { en: 'Paid', ua: 'Сплачено', pl: 'Zapłacone' },

  // ── Common ────────────────────────────────────────────────────────
  'common.error': { en: 'Error', ua: 'Помилка', pl: 'Błąd' },
  'common.select': { en: 'Select...', ua: 'Обрати...', pl: 'Wybierz...' },
};

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, params?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem('enjoys_lang');
    if (stored === 'en' || stored === 'ua' || stored === 'pl') return stored;
    return 'en';
  });

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang);
    localStorage.setItem('enjoys_lang', newLang);
  }, []);

  const t = useCallback((key: string, params?: Record<string, string>): string => {
    const entry = translations[key];
    if (!entry) return key;
    let text = entry[lang] ?? entry.en ?? key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        text = text.replace(`{${k}}`, v);
      });
    }
    return text;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
