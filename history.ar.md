# تاريخ المستودع

يحفظ هذا الملف نص README الموافق لكل نسخة في مستودع `vue`.

## 2023-08-08 | vue-3.3

### حزمة Vue 3.3 "Rurouni Kenshin"
- إعادة بناء الواجهة الأمامية بالكامل بواسطة Vite 4.3 و Vue 3.3.4 و Vue Router 4.2 و Pinia 2.1 مع مكونات SFC بـ `script setup` و macro `defineModel` و `defineOptions`.
- ترقية واجهة Express إلى 4.18.2 مع Helmet 6 وإرجاع حقل `features` الجديد ضمن `/api/health` و `/api/meta` بالإضافة إلى تحديث الاعتمادات (nodemon 2.0.22).
- تحديث سطر الأوامر (chalk 5.3، node-fetch 3.3، ora 6.3، yargs 17.7) لعرض `features` في أمر `status` مع الإبقاء على عمليات CRUD.
- ترقية تطبيق Electron إلى الإصدار 24 مع تحميل بناء Vite (`web/dist`) أو خادم التطوير (`VITE_DEV_SERVER_URL`) وإظهار `desktopConfig.channel`.
- تحديث ملفات README وسجل portfolio لتوثيق حالات الاستخدام الخاصة بـ Vue 3.3 وتكاملات الفوترة.

## 2022-08-12 | vue-2.7

### حزمة Vue 2.7 "Naruto"
- الترقية إلى Vue 2.7.14 وVue Router 3.5.4: توافق مع Composition API، تنقل Bootstrap مبسط، اعتماد احتياطي لـ `effectScope` وإعادة توجيه نحو `/dashboard`.
- إضافة لوحة تحكم داخل الـ SPA (المسار `/dashboard`) تعتمد على نقاط النهاية `/api/health` و`/api/meta` لمتابعة زمن التشغيل والإصدارات وإجماليات CRUD.
- واجهة Express 4.18.1 مع نقاط نهاية ميتا جديدة، تحديثات للاعتمادات (`nodemon` 2.0.19)، واحتساب الإحصاءات من المخزن في الذاكرة.
- سطر أوامر Node محدَّث (`chalk` 5، `node-fetch` 3، `ora` 6، `yargs` 17.5) يقدّم الخيار `--json` وأمر `status` لاختبار الـ API.
- تطبيق Electron انتقل إلى الإصدار 19 (تفعيل contextIsolation وإخفاء القائمة) مع تحديث سكربتات الـ CDN إلى Axios 0.27.2.

## 2021-08-14 | vue-3.2

### حزمة Vue 3.2 "Quintessential Quintuplets"
- الترقية إلى Vue 3.2.0 وVue Router 4.0.11 (استخدام effectScope لاحتواء الحالة المشتركة، و`shallowReactive` لإدارة التحميلات الجارية، و`<Suspense>` حول `router-view`، مع تفعيل `app.config.unwrapInjectedRef`).
- إضافة واجهة REST مبنية على Express 4.17 (`api/server.js`) تغطي العملاء/المنتجات/الفواتير/تفاصيل الفاتورة مع إعادة حساب تلقائي لإجمالي الفاتورة وتعبئة بيانات أولية.
- عملاء جدد: تطبيق Electron 13.2 يعيد استخدام واجهة الـSPA وواجهة أوامر Node (`yargs`, `node-fetch`, `chalk`, `ora`) لتشغيل عمليات CRUD كاملة.
- يقوم `js/services.js` بالتعرّف على عنوان الـAPI المحقون (سطح المكتب/الـCLI) مع الحفاظ على Axios 0.18 من أجل التوافق الحالي.

## 2020-10-15 | vue-3.0

### ترقية Vue 3.0 "One Piece"
- الترقية إلى Vue 3.0.0 (Composition API) وVue Router 4.0.0-rc.3 مع استخدام `createApp` و`createRouter` ودعم قائمة تنقل مخصصة لـ Bootstrap.
- إعادة كتابة المكونات باستخدام Composition API (`useErrors`, `reactive`, `ref`, `watch`) مع الحفاظ على التخزين المؤقت لطلبات REST عبر `pendingLoads`.
- تعزيز تهيئة التطبيق بواسطة `app.config.errorHandler` وتفعيل أدوات التطوير عند الحاجة مع الإبقاء على Axios 0.18 والعقود الحالية دون تغيير.
- تحديث README وملفات portfolio لشرح مكدس 2020 وتعليمات الدمج.

## 2019-02-07 | vue-2.6

### تطبيق Vue.js 2.6 لـ WebApiApp
- الترقية إلى Vue 2.6.1 و Vue Router 3.0.2 (نظام فتحات جديد، فئات نشطة متناسقة، وسلوك تمرير افتراضي).
- اعتماد Axios 0.18 مع توحيد شكل أخطاء HTTP ومنع الطلبات المكررة.
- إضافة مخزن مشترك يعتمد `Vue.observable` لإعادة استخدام قوائم العملاء والمنتجات بين جميع شاشات CRUD.
- تحديث README وملفات portfolio لشرح حزمة 2019 وأفضل الممارسات.

## 2017-10-17 | vue-2.5

### تحديث Vue.js 2.5
- الترقية إلى Vue 2.5.3 و Vue Router 3.0.1 (دعم رسمي، `scrollBehavior` افتراضي، فئات نشطة منسقة).
- استبدال vue-resource بـ Axios 0.16 مع عميل HTTP مشترك (عنوان أساس، ترويسات JSON، معالجة أخطاء الشبكة).
- تفعيل `Vue.config.errorHandler` وتقليل `productionTip` لتحسين التتبع.
- ضبط الموجّه لإرجاع المستخدم إلى أعلى الصفحة مع الحفاظ على مسارات CRUD.
- تحديث README وملفات portfolio لتعكس الحزمة الجديدة.

## 2016-11-15 | vue-2.0

### تطبيق Vue.js 2.0 لـ WebApiApp
هذا الإصدار يستهدف مشروع **WebApiApp** (.NET Framework) باستخدام Vue 2.0.3 و Vue Router 2.0.1 و vue-resource 1.0.3.

#### أبرز التحسينات
- الانتقال إلى Vue 2 (توجيهات `router-link` و`:key` والاختصارات `@`/`:`) مع موجّه 2.x وتطبيق جذر `new Vue({ router })`.
- إعادة كتابة المكوّنات وفق خيارات Vue 2 مع mixins وأدوات تنسيق مشتركة.
- تكييف النداءات HTTP مع vue-resource 1.x (`response.body`، الإعدادات الافتراضية، المتغير `API_ROOT`).
- الحفاظ على كامل مسارات CRUD (العملاء، المنتجات، الفواتير، تفاصيل الفواتير) والتحقق في الواجهة.

#### البنية
- `index.html`: نقطة الدخول، مكتبات CDN، قوالب `<script type="text/x-template">`.
- `css/app.css`: أنماط مساندة لـ Bootstrap.
- `js/services.js`: إعداد vue-resource، بناء الروابط، وتعريض `apiService`.
- `js/app.js`: mixins وأجزاء Vue 2، تعريف الموجّه، وكود الإقلاع.

#### المتطلبات
1. نشر **WebApiApp** (IIS Express، IIS، استضافة ذاتية...) وتحديد عنوان الـ API (`http://localhost:xxxx/api` افتراضياً).
2. السماح بطلبات XHR إلى هذا العنوان (نفس الأصل أو تفعيل CORS).
3. توفير المصادقة المطلوبة من `[Authorize]` (رمز Bearer، ملف تعريف ارتباط، إعداد IIS...).

#### الاستخدام
1. تقديم الملفات الساكنة (IIS، `http-server`، `lite-server`...) أو فتح `index.html` إذا كان المتصفح يسمح بطلبات cross-origin.
2. عند تشغيل الـ API على نطاق مختلف، عرّف المتغير قبل `js/services.js`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. تصفح الواجهة:
   - **العملاء**: إنشاء، تحديث، حذف.
   - **المنتجات**: إنشاء، تحديث، حذف.
   - **الفواتير**: إنشاء، تعديل (مع حفظ التفاصيل)، حذف.
   - **تفاصيل الفاتورة**: إدارة الأسطر من الواجهة المخصصة.

تعرض الرسائل الأخطاء القادمة من WebApiApp (مشكلات التحقق، رموز HTTP، المصادقة). عدّل `ErrorHandler` في `js/app.js` إذا كان الـ API يعيد شكلاً مختلفاً.

## 2015-12-03 | vue-1.0

### تطبيق Vue.js لـ WebApiApp
هذا الإصدار صُمم لاستهلاك مشروع **WebApiApp** باستخدام Vue 1.0 و vue-router 0.7 و vue-resource 0.7.

#### البنية
- `index.html`: نقطة الدخول مع مكتبات CDN وقوالب العرض.
- `css/app.css`: أنماط إضافية.
- `js/services.js`: إعداد vue-resource وطبقة HTTP بسيطة.
- `js/app.js`: تعريف الموجّه ومكوّنات CRUD (عملاء، منتجات، فواتير، تفاصيل).

#### المتطلبات
1. نشر **WebApiApp** (مثل IIS Express أو IIS) وتسجيل عنوان الـ API (`http://localhost:xxxx/api` افتراضياً).
2. التأكد من سماح المتصفح بطلبات XHR إلى هذا العنوان (نفس الأصل أو تمكين CORS).
3. تتطلب وحدات Web API السمة `[Authorize]`: وفر رمزاً أو اضبط المصادقة بما يناسب بيئتك.

#### الاستخدام
1. تقديم الملفات الساكنة (IIS، `http-server`، استضافة مدمجة...) أو فتح `index.html` مباشرة إذا سُمِح بطلبات cross-origin.
2. إذا كان الـ API على نطاق مختلف، أضف قبل `js/services.js` في `index.html`:

   ```html
   <script>
       window.__API_ROOT__ = 'http://localhost:5000/api';
   </script>
   ```

3. تنقّل في الواجهة:
   - **العملاء**: إنشاء، تحديث، حذف.
   - **المنتجات**: إنشاء، تحديث، حذف.
   - **الفواتير**: إنشاء، تعديل (مع الإبقاء على التفاصيل)، حذف.
   - **تفاصيل الفاتورة**: إدارة الأسطر من الواجهة المتخصصة.

تعرض التنبيهات رسائل الأخطاء القادمة من WebApiApp (التحقق، رموز HTTP، المصادقة).





