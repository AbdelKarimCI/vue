# سجل المستودع

يوثق هذا الملف محتوى ملف README المرافق لكل نسخة في مستودع `vue`.

## 2024-09-12 | vue-3.5

### حزمة Vue 3.5 "Tengen Toppa Gurren Lagann"
- ترقية متكاملة إلى Vue 3.5.22 و Vite 5.4 و Pinia 3.0 و Vue Router 4.6 و Axios 1.13.1 و Express 5.1 و Helmet 8.1 و Electron 30.3 (تطبيق الويب، واجهة البرمجة، سطر الأوامر، تطبيق سطح المكتب).
- واجهة الويب: تحويل المكوّنات `BaseField` و`SelectField` إلى reactive props destructure، استخدام `useId()` لحقول أكثر قابلية للوصول، نظام تنبيهات عالمي عبر `<Teleport defer>`، و`onWatcherCleanup()` مع `AbortController` لإلغاء عمليات الجلب الطويلة.
- واجهة Express 5.1 تعرض الآن القيمة `vueTarget` = 3.5.22 وقائمة `features` محدثة تركّز على مستجدات Vue 3.5.
- أداة CLI (chalk 5.6، ora 8.1، node-fetch 3.3، yargs 17.7) تضيف الأمر `meta` لعرض البيانات الوصفية مع الحفاظ على أوامر CRUD.
- تطبيق سطح المكتب Electron 30.3 يعيد تمرير البيانات الوصفية عبر preload (`desktopConfig`) وتم تحديث الوثائق (README، history باللغات الثلاث، وملف portfolio) لتغطية إصدار Vue 3.5.

## 2024-03-04 | vue-3.4

### حزمة Vue 3.4 "Slam Dunk"
- ترقية الحزمة الكاملة إلى Vue 3.4.15 وVite 5.1 وPinia 2.1.7 وAxios 1.6.7 وElectron 28 (تطبيق الويب، واجهة البرمجة، سطر الأوامر، تطبيق سطح المكتب).
- واجهة Vite: مكونات `BaseField` و`SelectField` تستعمل الآن `v-model` و`v-model:dirty` عبر `defineModel` مع ضبط المدخلات، كما تستفيد من `useTemplateRef` للتركيز التلقائي، و`RouterView` محاط بـ`Suspense`.
- واجهة Express 4.18.3 تعرض `vueTarget` = 3.4.15 وقائمة `features` محدثة (Vue 3.4 + Vite 5 + Electron 28) لاستهلاكها من الواجهة، CLI، وسطح المكتب.
- تطبيق سطر الأوامر والتطبيق المكتبي يستخدمان البيانات الوصفية نفسها (preload `desktopConfig`) مع الحفاظ على أوامر CRUD.
- تحديث الوثائق (README، سجلات FR/EN/AR، وملف portfolio) لتغطية إصدار Vue 3.4.

## 2023-08-08 | vue-3.3

### حزمة Vue 3.3 "Rurouni Kenshin"
- إعادة بناء كاملة للواجهة على Vite 4.3 مع Vue 3.3.4 وVue Router 4.2 وPinia 2.1: مكونات `script setup`، وحدات `defineOptions` و`defineModel`، حقول نماذج قابلة لإعادة الاستخدام، وتصميم جانبي متجاوب.
- ترقية واجهة Express إلى 4.18.2 مع Helmet 6، وتحديد `vueTarget` على 3.3.4، وتوفير قائمة `features` عبر `/api/health` و`/api/meta`، وتحديث أدوات التطوير (nodemon 2.0.22).
- تحديث واجهة سطر الأوامر (chalk 5.3، node-fetch 3.3، ora 6.3، yargs 17.7) بحيث تطبع `features` في أمر `status` مع الحفاظ على أوامر CRUD.
- ترقية تطبيق Electron إلى الإصدار 24 مع دعم تحميل خادم Vite أثناء التطوير أو بناء `web/dist`، وتوسيع البيانات الوصفية في `desktopConfig`.
- تحديث README وملف portfolio لشرح حالات استخدام Vue 3.3 وسير عمل الفوترة متعدد العملاء.

## 2022-08-12 | vue-2.7

### حزمة Vue 2.7 "Naruto"
- العودة إلى Vue 2.7.14 مع Vue Router 3.5.4 مع الحفاظ على Composition API (جسور `createApp`/`new Vue` ووصول `useRoute`/`useRouter`) وإضافة المسار `/dashboard`.
- إضافة لوحة معلومات SPA تعتمد على `/api/health` و`/api/meta` لإظهار زمن التشغيل وإجماليات CRUD ومعلومات تشغيل سطح المكتب.
- ترقية Express إلى 4.18.1 مع تحديث التبعيات (`nodemon` 2.0.19) وتوسيع نقاط الصحة/البيانات الوصفية بناءً على التخزين في الذاكرة.
- تحديث CLI (chalk 5، node-fetch 3، ora 6، yargs 17.5) مع خيار عام `--json` وأمر `status`.
- ترقية تطبيق Electron إلى الإصدار 19 (تفعيل contextIsolation، إخفاء القائمة، منع فتح النوافذ) وتحديث حزمة CDN إلى Axios 0.27.2.

## 2021-08-14 | vue-3.2

### حزمة Vue 3.2 "Quintessential Quintuplets"
- الترقية إلى Vue 3.2.0 وVue Router 4.0.11 (استخدام `effectScope` لمشاركة الحالة، و`shallowReactive` لطلبات التحميل، وتغليف `router-view` بـ`<Suspense>`، وتفعيل `app.config.unwrapInjectedRef`).
- إضافة واجهة REST خاصة بـExpress 4.17 (`api/server.js`) تغطي العملاء/المنتجات/الفواتير/التفاصيل مع إعادة احتساب تلقائي وإدراج بيانات تجريبية.
- تقديم عملاء متعددين: تطبيق Electron 13.2 يعيد استخدام الواجهة، وCLI مبني على Node (`yargs`, `node-fetch`, `chalk`, `ora`) يغطي جميع عمليات CRUD.
- `js/services.js` يتعرف على قيمة API المحقونة (سطح المكتب أو CLI) مع الحفاظ على توافق Axios 0.18.

## 2020-10-15 | vue-3.0

### ترقية Vue 3.0 "One Piece"
- الانتقال إلى Vue 3.0.0 مع Composition API وVue Router 4.0.0-rc.3 (استعمال `createApp` و`createRouter` وشق تنقل مخصص لـBootstrap).
- إعادة كتابة المكونات بنمط Composition API (`useErrors`, `reactive`, `ref`, `watch`) مع الحفاظ على تخزين الطلبات المشتركة عبر `pendingLoads`.
- تحسين الإقلاع (`app.config.errorHandler`، devtools مشروطة) دون تغيير عميل Axios 0.18 أو واجهات REST.
- تحديث README وملف portfolio لشرح مكدس 2020 ودليل التكامل.

## 2019-02-07 | vue-2.6

### تحديث Vue.js 2.6
- الترقية إلى Vue 2.6.1 وVue Router 3.0.2 (نظام فتحات جديد، فئات نشطة موحدة، `scrollBehavior` افتراضي).
- اعتماد Axios 0.18 مع توحيد رسائل الأخطاء وعميل HTTP مشترك ومنع التكرار.
- إدخال مخزن تفاعلي مشترك باستخدام `Vue.observable` لإعادة استخدام قوائم العملاء/المنتجات.
- تحديث README وملف portfolio لتوثيق مكدس 2019.

## 2017-10-17 | vue-2.5

### ترقية Vue.js 2.5
- الترقية إلى Vue 2.5.3 وVue Router 3.0.1 (دعم رسمي لـVue 2.5، فئات نشطة موحدة، إرجاع التمرير).
- استبدال vue-resource بـAxios 0.16 (عميل HTTP مشترك مع baseURL ورؤوس JSON ومعالجة أخطاء الشبكة).
- تفعيل `Vue.config.errorHandler` وتعطيل `productionTip` لتحسين التشخيص.
- تحديث نظام التوجيه لإعادة التمرير إلى الأعلى مع الحفاظ على مسارات CRUD.
- تحديث README وملف portfolio لشرح التغييرات.

## 2016-11-15 | vue-2.0

### تطبيق Vue.js 2.0 لـWebApiApp
يستهدف هذا الإصدار مشروع **WebApiApp** (.NET Framework) مع اعتماد حزمة Vue 2.0.3 وVue Router 2.0.1 وvue-resource 1.0.3.

#### التحسينات الأساسية
- الانتقال إلى Vue 2: أوامر `router-link` و`:key` والاختصارات `@`/`:`، واعتماد Router 2.x، وتهيئة الجذر عبر `new Vue({ router })`.
- إعادة كتابة المكونات بخيارات Vue 2 مع مشاركة mixins ووظائف التنسيق ومعالجة الأخطاء.
- تحديث استدعاءات HTTP لـvue-resource 1.x (`response.body`، الإعداد الافتراضي، تعديل `API_ROOT`).
- الحفاظ الكامل على مسارات CRUD (العملاء، المنتجات، الفواتير، تفاصيل الفاتورة) والتحقق في الواجهة.

#### البنية
- `index.html`: نقطة الدخول، تبعيات CDN، وقوالب `<script type="text/x-template">`.
- `css/app.css`: أنماط إضافية لـBootstrap.
- `js/services.js`: إعداد vue-resource وبناء الروابط وتوفير `apiService`.
- `js/app.js`: mixins مساعدة، مكونات Vue 2، تعريف الموجه، وكود الإقلاع.

#### المتطلبات
1. نشر أو استضافة **WebApiApp** (IIS Express، IIS، استضافة ذاتية...) وتحديد عنوان API (افتراضيًا `http://localhost:xxxx/api`).
2. السماح بطلبات XHR لهذا العنوان (نفس النطاق أو تحديد CORS).
3. توفير المصادقة المطلوبة بواسطة `[Authorize]` (رمز حامل، ملف تعريف ارتباط، إعداد IIS...).

#### الاستخدام
1. تقديم الملفات الثابتة (IIS، `http-server`، `lite-server`...) أو فتح `index.html` إذا كان المتصفح يسمح بالطلبات عبر النطاقات.
2. إذا كانت الـAPI على نطاق مختلف، عرّف المتغير قبل `js/services.js`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. التجول في الواجهة:
   - **العملاء**: إنشاء وتحديث وحذف.
   - **المنتجات**: إنشاء وتحديث وحذف.
   - **الفواتير**: إنشاء وتحديث (مع الحفاظ على التفاصيل) وحذف.
   - **تفاصيل الفاتورة**: إدارة البنود مباشرة من الواجهة.

تعكس رسائل الخطأ ما تعيده WebApiApp (أخطاء التحقق، رموز HTTP، مشاكل المصادقة). عدّل mixin `ErrorHandler` في `js/app.js` إذا كانت الـAPI تستخدم تنسيقًا مختلفًا.

## 2015-12-03 | vue-1.0

### تطبيق Vue.js لـWebApiApp
تم بناء هذا الإصدار لاستهلاك مشروع **WebApiApp** باستخدام منظومة Vue 1.0 وvue-router 0.7 وvue-resource 0.7.

#### البنية
- `index.html`: نقطة الدخول مع تبعيات CDN وقوالب الواجهات.
- `css/app.css`: أنماط إضافية.
- `js/services.js`: إعداد vue-resource وطبقة HTTP مبسطة.
- `js/app.js`: تعريف الموجه ومكونات CRUD (العملاء، المنتجات، الفواتير، التفاصيل).

#### المتطلبات
1. نشر أو استضافة **WebApiApp** (مثل IIS Express أو IIS) وتحديد عنوان الـAPI (`http://localhost:xxxx/api` افتراضيًا).
2. التأكد من أن المتصفح يسمح بطلبات XHR للنطاق (نفس النطاق أو CORS).
3. تتطلب وحدات تحكم Web API السمة `[Authorize]`: وفر رمزًا أو إعداد المصادقة المناسبة.

#### الاستخدام
1. تقديم الملفات الثابتة (IIS، `http-server`، استضافة مدمجة...) أو فتح `index.html` مباشرة إذا كان الوصول عبر النطاقات مسموحًا.
2. عندما تكون الـAPI على نطاق مختلف، أضف قبل `js/services.js` في `index.html`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. تصفح الواجهة:
   - **العملاء**: إنشاء، تحديث، حذف.
   - **المنتجات**: إنشاء، تحديث، حذف.
   - **الفواتير**: إنشاء، تحديث (مع الحفاظ على التفاصيل)، حذف.
   - **تفاصيل الفاتورة**: إدارة البنود عبر الشاشة المخصصة.

تعكس تنبيهات الخطأ الرسائل القادمة من WebApiApp (أخطاء التحقق، رموز HTTP، مشاكل المصادقة).

