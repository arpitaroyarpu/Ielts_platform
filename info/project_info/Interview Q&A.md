# IELTS Platform – Interview Q&A

এই ডকুমেন্টটা শুধুমাত্র viva / interview প্রস্তুতির জন্য। এখানে প্রজেক্ট–রিলেটেড common conceptual প্রশ্ন আর তার short, clear answer রাখা হয়েছে।

---

## 1. Which Normal Form is your database?

**Answer:**  
Our database is designed up to **Third Normal Form (3NF)**.

- **1NF:**  
  - কোনো table-এ repeating group বা comma-separated values নেই।  
  - Example: basic user data `users` টেবিলে, teacher-এর extra তথ্য `instructor_profiles` টেবিলে।
- **2NF:**  
  - সব non-key attribute পুরো primary key-এর উপর depend করে, partial dependency নেই।
- **3NF:**  
  - Transitive dependency কমানোর জন্য আলাদা টেবিল ব্যবহার করেছি।  
  - Example: `users`, `roles`, `permissions` আলাদা টেবিল; user টেবিলে permission list সরাসরি রাখিনি, বরং pivot টেবিল ব্যবহার করেছি।

---

## 2. Why didn’t you store audio files directly in the database?

**Answer:**

- Audio ফাইলগুলো অনেক বড়, তাই BLOB হিসেবে ডাটাবেজে রাখলে:
  - Database size অনেক বেড়ে যেত
  - Backup ও query performance খারাপ হয়ে যেত
- আমরা কী করেছি:
  - Audio ও অন্যান্য media **Cloudinary / file storage**-এ রেখেছি
  - Database–এ শুধু **URL ও metadata** রেখেছি (যেমন `audio_url`)
- এই ডিজাইনের benefit:
  - CDN দিয়ে fast streaming সম্ভব
  - Storage ও database আলাদা ভাবে scale ও backup করা যায়
  - Laravel filesystem ও Cloudinary SDK-এর সাথে natural integration হয়

---

## 3. What is a Many-to-Many relationship? How did you handle it?

**Answer (Concept):**

- Many‑to‑many মানে:
  - এক entity-র এক বা একাধিক অন্য entity থাকতে পারে  
  - আবার উল্টো দিকেও একইভাবে এক–এর–সাথে–অনেক
- Example (সাধারণ ধারণা):
  - এক user-এর একাধিক role থাকতে পারে (admin, teacher, student)
  - এক role অনেক user-কে assign করা যায়

**In our project:**

- **Users ↔ Roles**
  - `users` টেবিল – user basic info
  - `roles` টেবিল – role definitions
  - Pivot table – role ও user link করে (মাইগ্রেশন: `create_role_permission_tables`)
- **Roles ↔ Permissions**
  - `roles` + `permissions` টেবিল
  - Pivot table দিয়ে many‑to‑many mapping

**Implementation (Laravel Eloquent):**

- Model relation:
  - `User` model → `roles()` uses `belongsToMany(Role::class)`
  - `Role` model → `permissions()` uses `belongsToMany(Permission::class)`
- Permission check:
  - Middleware / helper দিয়ে logged-in user-এর roles→permissions থেকে access control করা হয়।

---

## 4. What happens if test submission fails midway?

**Answer:**  
আমরা test flow–টা দুটো স্টেজে handle করেছি।

### 4.1 During answering (before final submit)

- প্রতিটি প্রশ্নের উত্তর যখন দেই:
  - Frontend থেকে API কল হয়: `/test-results/{id}/submit-answer`
  - Backend-এ `Answer::updateOrCreate(...)` দিয়ে ঐ question-এর answer DB তে save হয়
- তাই:
  - যদি মাঝপথে browser বন্ধ হয় বা নেট disconnect হয়, আগ পর্যন্ত দেওয়া সব answer database এ safe থাকে
  - পরে student আবার test শুরু করলে, backend পূর্বের `in_progress` attempt detect করে এবং saved answers ফেরত দেয় (resume করা যায়)

### 4.2 During final submit

- Final submit API:
  - সব saved answers থেকে listening/reading score calculate করে
  - Writing / Speaking answer গুলো `student_submissions` টেবিলে কপি হয় manual evaluation-এর জন্য
  - `test_results` টেবিলে status (`completed` বা `pending_evaluation`) এবং score update হয়
- যদি final submit request এর সময় error হয়:
  - API proper HTTP error code দিয়ে ফেইলিউর জানায়
  - সাধারণত `test_results` row `in_progress` অবস্থায় থাকে, তাই user পুনরায় submit করতে পারে
- মূল ধারণা:
  - Incremental saving + safe finalization  
  - মাঝপথে কোনো critical data যেন হারিয়ে না যায়, সে জন্য উত্তরগুলো আগে থেকে সেভ রাখা হয়

---

## 5. How does your system handle 10,000+ concurrent users?

**Answer (architectural view):**

এই প্রজেক্ট এখন single server–এ রান করলেও, architecture এমন রাখা হয়েছে যেন future-এ horizontal scale করা যায়।

- **Stateless REST API + JWT:**
  - Backend pure REST API, authentication JWT token দিয়ে হয়
  - Server–side session খুব লাইট, তাই একাধিক Laravel server load balancer এর পিছনে দেওয়া যায়
- **Normalized DB + indexing:**
  - Database 3NF, proper primary/foreign key আছে
  - বড় list endpoints (results, logs, announcements) সব pagination সহ, তাই এক রিকোয়েস্টে limit করা data পাঠাই
- **Queues ও background jobs:**
  - Heavy কাজ (audio processing, AI analysis, notifications) queue job দিয়ে background-এ চালানো যায়
  - এতে main request–response path দ্রুত থাকে
- **Scaling strategy (যদি সত্যি 10,000+ user আসে):**
  - একাধিক Laravel app server → Load balancer (Nginx/ELB)
  - আলাদা DB server + optional read replicas
  - Static assets ও media CDN ও Cloudinary থেকে serve করা

Exam-এ বলতে পারো:  
“Currently it runs on a single node for the university project scope, but the design (stateless JWT API, normalized DB, pagination, queues) allows horizontal scaling to handle 10,000+ users with load balancing and caching.”

---

## 6. What happens if power fails during commit?

এই প্রশ্নে সাধারণত database commit বোঝায়, আমি দুই দিক explain করব।

### 6.1 Database transaction commit

- আমরা MySQL (InnoDB) ব্যবহার করছি, যা **ACID compliant**
- যেখানে একসাথে একাধিক table–এ কাজ হয় (যেমন bulk question creation), সেগুলো Laravel-এর `DB::transaction(...)` দিয়ে wrap করা:
  - যদি power failure / crash **commit-এর আগে** হয় → পুরো transaction rollback হয়, partial data থাকে না
  - যদি **commit-এর পরে** হয় → data already disk–এ safely persist হয়ে গেছে
- ফলে:
  - “all-or-nothing” behavior পাই, অর্থাৎ half–saved অবস্থা খুবই rare

### 6.2 Git commit (source code)

- Git কমিটও atomic ভাবে লেখে
- Power failure commit time এ হলে:
  - আগের কমিট safe থাকে, repo corrupt হয় না
  - উঠার পর `git status` দেখে আবার commit retry করা যায়

এভাবে database layer আর version control দুটোতেই partial/inconsistent state কমানোর চেষ্টা করা হয়েছে।

---

## 7. What is a database?

**Answer:**  

- Database হল একটা **structured data collection**, যেটা কম্পিউটার সিস্টেমে stored থাকে এবং easyভাবে access, manage আর update করা যায়।  
- আমাদের IELTS প্রজেক্টে:
  - MySQL database আছে যেখানে users, tests, questions, answers, study materials, blog posts ইত্যাদি আলাদা টেবিল হিসেবে রাখা হয়।
  - Frontend থেকে যেকোনো data (যেমন নতুন test result বা নতুন blog post) আসলে সেগুলো এই database এ save হয়।

সহজ ভাষায়:  
> “Database মানে হলো project‑এর সব information রাখার central জায়গা, যেখান থেকে backend প্রয়োজনমতো data পড়ে বা লিখে।”

---

## 8. What is a relational database?

**Answer:**  

- Relational database মানে এমন database যেখানে data **table** আকারে থাকে আর table গুলোর মধ্যে **relationship** define করা থাকে (primary key / foreign key দিয়ে)।  
- Our project uses **MySQL**, যা একটা relational DBMS.
- Example in our project:
  - `users` টেবিল user basic information রাখে।
  - `ielts_tests` টেবিল test এর master data রাখে।
  - `test_results` টেবিল বলে কোন user কোন test attempt করেছে — এখানে `user_id` হল `users` টেবিলের সাথে relational link।

এভাবে প্রতিটি table আলাদা entity represent করে, আর key‑গুলোর মাধ্যমে relation define হয় – তাই এটাকে relational database বলা হয়।

---

## 9. What is an attribute in a database?

**Answer:**  

- Attribute মানে হলো **একটা entity–র বৈশিষ্ট্য**, অর্থাৎ table–এর column।  
- Example:
  - `users` টেবিলে `name`, `email`, `password`, `role_id` – এগুলো সব attribute।
  - `ielts_tests` টেবিলে `title`, `module`, `duration_minutes` – এগুলোও attribute।

তুমি viva‑তে বলতে পারো:  
> “Attribute মানে table‑এর প্রতিটি column, যা একটা record‑এর specific তথ্য describe করে। যেমন user এর নাম, email, role ইত্যাদি।”

---

## 10. What are the types of attributes?

**Answer (concept + project example):**

Common attribute types:

1. **Simple attribute**  
   - আর ভেঙে ভাগ করার দরকার নেই।  
   - Example: `users.name`, `users.email`, `ielts_tests.module`.

2. **Composite attribute**  
   - একাধিক part নিয়ে গঠিত attribute; আমরা সাধারণত database design এ part গুলোকে আলাদা column করি।  
   - Example idea: full name = first name + last name।  
   - আমাদের প্রজেক্টে user এর নাম simple ভাবে একটিই নিচ্ছি, চাইলে future এ `first_name`, `last_name` করে composite ভাবে রাখতে পারি।

3. **Single-valued attribute**  
   - এক record–এর জন্য একটাই value থাকে।  
   - Example: `users.email`, `ielts_tests.duration_minutes`.

4. **Multi-valued attribute**  
   - এক record–এর জন্য একাধিক value থাকতে পারে → relational design এ সাধারণত **separate table** করে রাখি।  
   - Example: এক student–এর একাধিক **test_result** থাকতে পারে → আমরা `test_results` আলাদা টেবিলে রেখে `user_id` foreign key দিয়েছি।

5. **Derived attribute**  
   - অন্য attribute থেকে calculate করা যায়।  
   - Example: total attempts count, average band score – এগুলো আমরা queries/analytics থেকে derive করি, আলাদা column এ সবসময় store করি না।

তুমি চাইলে সংক্ষেপে বলতে পারো: simple, composite, single‑valued, multi‑valued, আর derived attribute – প্রজেক্টের উদাহরণ দিয়ে।

---

## 11. What happens if we create only one table instead of multiple tables?

**Answer (based on this project):**  

ধর, সব data `master_table` নামের একটিই table এ রাখলাম – users, tests, questions, results, materials, blogs সব একসাথে।  

Problems:

- **High redundancy:**  
  - প্রতিটি row–তে user info, test info, question info বার বার repeat হবে।
- **Update anomaly:**  
  - একজন student–এর email change করলে শত শত row তে একই email change করতে হবে; কোনোটা miss হলে data inconsistent।
- **Insert anomaly:**  
  - যদি কেউ এখনো কোনো test না দিয়ে থাকে, কিন্তু তার account create করতে চাই → test‑related columnগুলোতে `NULL`/random value রাখতে হবে।
- **Delete anomaly:**  
  - কোনো পুরনো test delete করলে, সাথে সাথে student সম্পর্কে অন্য data–ও হারিয়ে যেতে পারে।
- **Performance & maintenance সমস্যা:**  
  - Very wide table, অনেক column, অনেক null, indexing করা ও query লেখা দুইই কঠিন হবে।

তাই আমাদের প্রজেক্টে আলাদা আলাদা table রেখেছি: `users`, `ielts_tests`, `questions`, `test_results`, `study_materials`, `blog_posts` ইত্যাদি – যাতে structure clean থাকে এবং 3NF maintain হয়।

---

## 12. Why should we create separate tables for different roles?

**Answer:**  

আমাদের প্রজেক্টে students, instructors, admins – এদের সবাই `users` টেবিলেই থাকে, কিন্তু **roles** আলাদা টেবিলে (`roles`) রেখেছি।

কারণ:

- **Normalization:**  
  - Role নাম (`Admin`, `Instructor`, `Student`) বার বার লিখে redundancy বাড়ানোর বদলে `roles` টেবিলে একবার রেখেছি, `users.role_id` দিয়ে link করেছি।
- **Flexibility:**  
  - ভবিষ্যতে নতুন role (যেমন `InstituteOwner`) add করতে চাইলে শুধুই `roles` টেবিলে record add করলেই হবে।
- **Permission system:**  
  - `roles` টেবিল থেকে `permissions` টেবিলের সাথে many‑to‑many relation করা সহজ হয়।
- **Cleaner logic:**  
  - Application‑এ `user->roles` বা `user->hasRole('admin')` এইভাবে কাজ করা যায়।

তুমি বলতে পারো:  
> “Different roles আলাদা টেবিলে রাখলে redundancy কমে, permission system flexible হয়, আর future change করা সহজ হয়।”

---

## 13. What does “minimal” mean in a database context?

**Answer (key context):**  

ডাটাবেজে “minimal” শব্দটি সাধারণত **key** এর ক্ষেত্রে use হয়।

- একটা **super key** হচ্ছে এমন attribute set যা row কে uniquely identify করে।  
- **Minimal super key** মানে:
  - সেটের মধ্যে কোনো attribute বাদ দিলে আর unique থাকবে না।
  - এই minimal super key–ই সাধারণত **candidate key** বা primary key candidate হয়।

Example in our project:

- `users` টেবিলে `{id}` নিজে থেকেই একটা minimal super key → তাই এটাকে **primary key** নিয়েছি।
- `{id, email}` সেটাও super key, কিন্তু minimal না, কারণ শুধু `id` দিয়েই uniqueness পাওয়া যায়।

সোজা ভাষায়:  
> “Minimal মানে just enough attribute যাতে row uniquely identify হয়, এর থেকে একটাও বেশি না।”

---

## 14. What is a primary key?

**Answer:**  

- Primary key হলো এমন attribute (বা attribute set) যেটা:
  - প্রতিটি row কে unique ভাবে identify করে  
  - `NULL` হতে পারে না  
  - সাধারণত indexed থাকে

আমাদের প্রজেক্টে:

- `users.id`, `ielts_tests.id`, `questions.id`, `test_results.id`, `study_materials.id`, `blog_posts.id` – সবগুলোই primary key (auto‑increment integer)।

Viva‑তে বলো:  
> “Primary key হল টেবিলের এমন একটা column যা দিয়ে প্রতিটি row কে আলাদা করে চেনা যায়, যেমন আমাদের `users` টেবিলের `id`।”  

---

## 15. What is a foreign key?

**Answer:**  

- Foreign key হলো এমন attribute, যেটা অন্য table–এর primary key–কে reference করে এবং দুইটা টেবিলের মধ্যে **relationship** তৈরি করে।

Project examples:

- `test_results.user_id` → `users.id` কে reference করে (এক user–এর অনেক result)।  
- `questions.test_id` → `ielts_tests.id` কে reference করে (এক test–এর অনেক question)।  
- `study_materials.created_by` → `users.id` → কে material upload করেছে।  

এটার benefit:

- Referential integrity maintain হয় – অর্থাৎ এমন test result রাখা যাবে না যার `user_id` কোনো user এর সাথে match করে না।

---

## 16. What is a one-to-one relationship?

**Answer:**  

- One‑to‑one মানে:
  - একটা entity–র জন্য সর্বোচ্চ একটাই related entity থাকে, এবং উল্টো দিকেও তাই।

Concept example + project mapping:

- Suppose আমরা `users` এর জন্য আলাদা `student_profiles` টেবিল রাখলাম:
  - এক `users.id` → একটাই `student_profiles.user_id` (এক user-এর একটাই profile)  
  - এক `student_profiles.user_id` → একটাই user
- যদিও আমাদের current implementation এ আলাদা profile টেবিল নেই, but design করলে এইভাবে one‑to‑one relation define করতাম।

Viva sentence:  
> “One‑to‑one relation মানে each row in table A is related with at most one row in table B, যেমন একজন user‑এর একটা মাত্র profile থাকলে user ↔ profile one‑to‑one।”  

---

## 17. What is a one-to-many relationship?

**Answer:**  

- One‑to‑many মানে:
  - Table A–এর এক record থেকে Table B–এর একাধিক record থাকবে।

Project examples:

- **User ↔ TestResults**
  - এক student (একটা `users.id`) অনেক test attempt করতে পারে → অনেক `test_results` row।  
  - কিন্তু প্রতিটি `test_results` row শুধু এক `user_id` এর সাথেই linked থাকে।
- **IeltsTest ↔ Questions**
  - এক test (`ielts_tests.id`) এর নিচে অনেক `questions` থাকে।

এটাই classic one‑to‑many: parent টেবিল (users / tests), child টেবিল (results / questions)।

---

## 18. What is a many-to-many relationship?

**Answer (recap + project):**  

আগে প্রশ্ন ৩‑এ আমরা example দিয়েছি, এখানে সংক্ষেপে আবার:

- Many‑to‑many মানে:
  - A এর এক row → B এর অনেক row এর সাথে linked  
  - আবার B এর এক row → A এর অনেক row এর সাথে linked

Project example:

- **Users ↔ Roles**
  - এক user–এর একাধিক role থাকতে পারে (যেমন `student` + `instructor`)  
  - আবার এক role অনেক user–এর সাথে থাকতে পারে
- Relational mapping:
  - `users` + `roles` টেবিল  
  - মাঝখানে pivot / mapping table (যেমন `role_user` বা Laravel‑এর policy অনুযায়ী) যেখানে `user_id` + `role_id` থাকে।

এই mapping table দিয়েই many‑to‑many relation implement করা হয়।

---

## 19. What is mapping in a database?

**Answer:**  

“Mapping” শব্দটা সাধারণত দুভাবে use হয়:

1. **Conceptual → Relational mapping**  
   - ER diagram / conceptual model থেকে বাস্তব relational table design করাকে mapping বলা হয়।  
   - Example:
     - Entity `User` → table `users`  
     - Entity `IeltsTest` → table `ielts_tests`  
     - Relationship “User attempts Test” → table `test_results`

2. **Many‑to‑many mapping table**  
   - Users ↔ Roles example এ:
     - `role_user` টেবিল basically mapping table – কোন user–এর কোন role আছে সেটা map করে।

তুমি viva‑তে বলতে পারো:  
> “Mapping মানে হলো conceptual model এর entity আর relationship গুলাকে বাস্তব table আর foreign key এ translate করা।”  

---

## 20. What is an ER diagram? Explain for this project.

**Answer:**  

- **E**R diagram = **Entity–Relationship diagram**  
- এটা দিয়ে আমরা visually দেখাই:
  - কোন কোন **entity** আছে (table–এর candidate)
  - তাদের key attribute কী
  - এক entity অন্য entity–র সাথে কেমন relation এ আছে (1‑1, 1‑many, many‑many)

আমাদের IELTS project এর ER diagram কথা দিয়ে explain করলে:

- Main **entities**:
  - `User` – attributes: id, name, email, password, etc.
  - `Role` – id, name (Admin, Instructor, Student)
  - `Permission` – id, name (create-test, view-results, ইত্যাদি)
  - `IeltsTest` – id, title, module, duration
  - `Question` – id, test_id, section, question_text, correct_answer, ইত্যাদি
  - `TestResult` – id, user_id, test_id, score, status, attempt_time
  - `StudyMaterial` – id, title, type, category, url/file_path, created_by
  - `BlogPost` – id, title, category, image, content, author_id

- **Relationships**:
  - User – Role : many‑to‑many (এক user–এর একাধিক role, এক role অনেক user এর)  
    - Mapping table: UserRole / role_user
  - Role – Permission : many‑to‑many  
  - User – TestResult : one‑to‑many (এক user–এর অনেক result)  
  - IeltsTest – Question : one‑to‑many (এক test–এর অনেক question)  
  - IeltsTest – TestResult : one‑to‑many (এক test অনেক student attempt করতে পারে)  
  - User – StudyMaterial : one‑to‑many (এক instructor/admin অনেক material upload করতে পারে)  
  - User – BlogPost : one‑to‑many (এক author অনেক blog লিখতে পারে)

এক লাইনে বলতে গেলে:  
> “ER diagram আমার project‑এর main entity গুলো (User, Role, Test, Question, Result, StudyMaterial, BlogPost ইত্যাদি) আর তাদের relationships visually দেখায় – যাতে clear বোঝা যায় কে কার সাথে 1‑1, 1‑many বা many‑many relation এ আছে এবং কোন key দিয়ে link করা হয়েছে।”  

---

## 21. What is JWT authentication?

**Answer:**  

- JWT = **JSON Web Token** – এটা একটা ছোট signed string, যেটা তিনটা অংশ নিয়ে গঠিত:
  - Header → কোন algorithm, কোন type (JWT)  
  - Payload → user সম্পর্কিত তথ্য (যেমন id, email, role)  
  - Signature → server এর secret key দিয়ে sign করা অংশ
- Idea:
  - User login করলে backend এই token বানায়  
  - পরে client (React app) প্রতিটি protected API call‑এ header এ এই token পাঠায়:
    - `Authorization: Bearer <token>`
  - Backend signature verify করে বুঝে কে logged‑in আছে।

এক লাইনে:  
> “JWT authentication মানে হলো user identity টা একটি signed token এ বহন করে প্রতিটি request‑এ পাঠানো, যাতে server stateless ভাবে user verify করতে পারে।”  

---

## 22. How is JWT authentication used in your IELTS project?

**Answer (step‑by‑step):**

1. **Login time**  
   - Student / Admin login form থেকে email + password Laravel API তে যায় (যেমন `POST /api/login`).  
   - Credentials ঠিক থাকলে backend JWT token generate করে এবং response এ দেয়:
     - `access_token` + `token_type` + user তথ্য (name, role ইত্যাদি)।

2. **Frontend এ token save**  
   - React app এই token `localStorage` / memory তে রাখে।  
   - Axios instance (frontend/src/api/axios.js) এ default `Authorization` header হিসেবে সেট করা হয়:
     - `Authorization: Bearer <token>`

3. **Protected API access**  
   - Student যখন `/materials`, `/blogs`, `/dashboard` এর মতো protected route call করে, Axios স্বয়ংক্রিয়ভাবে header এ token পাঠায়।  
   - `routes/api.php` এ এগুলো `auth:api` middleware এর ভিতরে থাকে:
     - উদাহরণ: `Route::group(['middleware' => ['api', 'auth:api']], function () { ... });`

4. **Backend এ verification**  
   - `auth:api` middleware header থেকে JWT পড়ে, secret key দিয়ে signature verify করে।  
   - Token valid হলে payload থেকে user id বের করে, এবং `Auth::user()` হিসেবে সেট করে।  
   - Controller গুলো তখন শুধু `$request->user()` বা `Auth::user()` ব্যবহার করে জানতে পারে কে request করেছে।

5. **Logout**  
   - আমাদের scope এ simple logout: frontend থেকে token delete করে দেই (localStorage clear), ফলে পরের request‑এ আর Authorization header যায় না → user effectively logged‑out।

Viva‑তে short version:  
> “এই project‑এ React frontend login করলে Laravel backend একটি JWT token দেয়। ওই token আমরা localStorage এ রেখে Axios দিয়ে প্রতিটি protected request‑এ `Authorization: Bearer` header এ পাঠাই। Laravel এর `auth:api` middleware token verify করে `Auth::user()` set করে, তাই server user কে চিনে নিরাপদভাবে test, materials, blog ইত্যাদি data serve করে।”  
