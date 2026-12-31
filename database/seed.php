<?php
// put the sample books into the database (run setup.php first)
$conn = mysqli_connect("localhost", "root", "", "unibooks");
if ($conn) {
    echo "connected";
}
mysqli_set_charset($conn, "utf8mb4");

// categories
$q = "insert ignore into categories (slug, name)
      values ('fiction-novels', 'Fiction & Novels')";
if (mysqli_query($conn, $q)) {
    echo "<br>category fiction-novels is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('self-development', 'Self-Development')";
if (mysqli_query($conn, $q)) {
    echo "<br>category self-development is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('business-finance', 'Business & Finance')";
if (mysqli_query($conn, $q)) {
    echo "<br>category business-finance is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('religion', 'Religion')";
if (mysqli_query($conn, $q)) {
    echo "<br>category religion is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('history-politics', 'History & Politics')";
if (mysqli_query($conn, $q)) {
    echo "<br>category history-politics is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('science-tech', 'Science & Tech')";
if (mysqli_query($conn, $q)) {
    echo "<br>category science-tech is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('kids-ya', 'Kids & YA')";
if (mysqli_query($conn, $q)) {
    echo "<br>category kids-ya is saved";
}

$q = "insert ignore into categories (slug, name)
      values ('notebook', 'Notebook')";
if (mysqli_query($conn, $q)) {
    echo "<br>category notebook is saved";
}

// books
$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (1, (select id from categories where slug = 'fiction-novels'),
      'سر الأسرار', 'دان براون', 12, 50, 320, 'assets/image/home/book1.jpg', 'خلال رحلة إلى براغ لإلقاء محاضرة، يجد روبرت لانغدون نفسه متورطًا في دوامة من الغموض عندما تختفي العالمة المرموقة كاثرين سولومون من غرفتهما في الفندق بشكل غامض، بعيدًا عن وطنه وعن محيطه المألوف. المدينة العريقة، براغ، التي امتزجت تاريخها بالأساطير والأسرار على مدى ألفي عام، تصبح مسرحًا لأحداث مشوقة تحركها مؤامرات خفية وطيف من ماضي المدينة المظلم يراقب كل خطوة.
بين شوارعها الضيقة وقصورها القديمة، يكتشف لانغدون شبكة من الرموز والألغاز التي تقوده إلى مدينة سرية مخفية في وضح النهار، مدينة احتفظت بأسرارها قرونًا طويلة ولن تفصح عنها بسهولة. في مواجهة تهدد فيها كل المعارف التي يعتز بها، سيضطر لانغدون إلى استثمار كل خبراته ومعارفه الغامضة لفك شفرة المؤامرة وإنقاذ كاثرين قبل أن تُبتلع في دوامة الخيانة والخطر، وليكون صراعهم في قلب هذه المدينة القديمة اختبارًا حقيقيًا لعبقريته وشجاعته، في مغامرة تشهد صراعًا بين التاريخ والحداثة، بين المعرفة والقوة، وبين الخداع والحقيقة.
\"انغمس في مغامرة دان براون الجديدة، حيث الرموز القديمة والخيانة الغامضة تصنع سباقًا مثيرًا لإنقاذ ما هو أعز على قلبك… هل تجرؤ على كشف الأسرار؟\"', 'Arabic', 'الدار العربية للعلوم الناشرون', 2025, 584)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 1 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (2, (select id from categories where slug = 'fiction-novels'),
      'كل أزرق السماء', 'ميليسا دا كوستا', 6.5, 0, 180, 'assets/image/home/book2.jpg', 'إميل شاب بلغ 26 عامًا، تم تشخيصه بمرض الزهايمر المبكر. قدّر الأطباء أن ذاكرته لن تصمد أكثر من سنتين، فيقرر إميل الإبحار في رحلة أخيرة، فرارًا من المستشفى، ومن شفقة عائلته وأصدقائه.
نشر إعلانًا عن البحث عن رفيق لمشاركة هذه الرحلة الأخيرة. ولدهشته، تلقى ردًا من فتاة اسمها جوان، أمتعتها الوحيدة هي حقيبة ظهر، وقبعة سوداء كبيرة، ولا يوجد تفسير لوجودها.
وهكذا تبدأ رحلة مذهلة من الجمال. في كل منعطف من هذه الرحلة، من خلال لقاء الآخرين واكتشاف الذات، يولد الفرح والخوف والصداقة والحب الذي يخترق قشرة الألم لدى إميل شيئًا فشيئًا.
كتابة مفعمة بالحيوية واليقظة، وحوارات لا تشوبها شائبة، وشخصيات صادقة ومحبوبة، تحملنا إلى نهاية غير متوقعة، مليئة بالمشاعر.
لا نخرج كما كنا من هذه القصة الرائعة المؤثرة، التي كتبتها ميليسا دا كوستا ببراعة.', 'Arabic', 'منشورات وسم', 2025, 674)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 2 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (3, (select id from categories where slug = 'self-development'),
      'أبي الذي أكره', 'د. عماد رشاد عثمان', 7, 20, 260, 'assets/image/home/book3.jpg', 'كانت أصواتهم تطل من وراء قضبان السجن.. جميعهم أبرياء في حقيقة الأمر، وسجنهم هو جرم لم يرتكبوه لكنهم تشربوه فصار يقيدهم عن تحقيق ذواتهم.
لم يكونوا يدركون أن الأبواب مفتوحة وبإمكانهم الفرار، فقد ألفوا هذه الزنازين وصنعها لهم أحباؤهم (آباء، أمهات، أو رموز مجتمعية) باسم الحب أو المصلحة.
حتى تجاسر أحدهم يوماً ودفع الباب لينفرج ودخل نور التعافي، ثم خرج للممر وصاح في المحبوسين أن الحياة خارج الأقفاص ممكنة وليست محرّمة عليهم.
حينها فُتحت الأبواب وخرج الحبيسون ليلتقوا في رحلة الهروب من \"السجن الناعم\"، ونقشوا حكايات تشافيهم على الجدران لتكون دليلاً للهروب لكل من يلقي به القدر في سجن كهذا، ومن تلك النقوش وُلد هذا الكتاب.', 'Arabic', 'الرواق للنشر والتوزيع', 2020, 312)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 3 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (4, (select id from categories where slug = 'fiction-novels'),
      'ثلاثية غرناطة', 'رضوى عاشور', 9.5, 12, 410, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار الشروق', 1994, 520)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 4 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (5, (select id from categories where slug = 'fiction-novels'),
      'موسم الهجرة إلى الشمال', 'الطيب صالح', 5, 30, 520, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار العودة', 1966, 160)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 5 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (6, (select id from categories where slug = 'fiction-novels'),
      'The Alchemist', 'Paulo Coelho', 8, 25, 610, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'HarperOne', 1988, 208)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 6 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (7, (select id from categories where slug = 'fiction-novels'),
      '1984', 'George Orwell', 7.5, 0, 480, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Penguin Books', 1949, 328)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 7 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (8, (select id from categories where slug = 'fiction-novels'),
      'ساق البامبو', 'سعود السنعوسي', 8.5, 18, 350, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'الدار العربية للعلوم ناشرون', 2012, 392)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 8 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (9, (select id from categories where slug = 'self-development'),
      'Atomic Habits', 'James Clear', 14, 40, 700, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Penguin Random House', 2018, 320)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 9 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (10, (select id from categories where slug = 'self-development'),
      'العادات السبع للناس الأكثر فعالية', 'ستيفن كوفي', 11, 15, 300, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'مكتبة جرير', 2004, 440)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 10 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (11, (select id from categories where slug = 'self-development'),
      'قوة العقل الباطن', 'جوزيف ميرفي', 6, 0, 280, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار المعرفة', 2015, 224)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 11 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (12, (select id from categories where slug = 'business-finance'),
      'Rich Dad Poor Dad', 'Robert T. Kiyosaki', 10, 22, 520, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Plata Publishing', 1997, 336)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 12 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (13, (select id from categories where slug = 'business-finance'),
      'من الصفر إلى الواحد', 'بيتر ثيل', 9, 9, 210, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'مكتبة جرير', 2014, 224)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 13 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (14, (select id from categories where slug = 'business-finance'),
      'The Intelligent Investor', 'Benjamin Graham', 15, 7, 260, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'HarperBusiness', 1949, 640)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 14 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (15, (select id from categories where slug = 'religion'),
      'مختصر تفسير ابن كثير', 'ابن كثير', 18, 14, 330, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار الفكر', 2010, 1100)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 15 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (16, (select id from categories where slug = 'religion'),
      'رياض الصالحين', 'الإمام النووي', 6, 60, 450, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار ابن حزم', 2008, 700)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 16 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (17, (select id from categories where slug = 'history-politics'),
      'مقدمة ابن خلدون', 'ابن خلدون', 13, 11, 310, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار الفكر', 2005, 880)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 17 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (18, (select id from categories where slug = 'history-politics'),
      'Sapiens', 'Yuval Noah Harari', 13, 35, 590, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Harper', 2015, 512)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 18 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (19, (select id from categories where slug = 'history-politics'),
      'The Prince', 'Niccolò Machiavelli', 5.5, 20, 190, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Penguin Classics', 1532, 140)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 19 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (20, (select id from categories where slug = 'science-tech'),
      'A Brief History of Time', 'Stephen Hawking', 11, 16, 340, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Bantam Books', 1988, 256)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 20 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (21, (select id from categories where slug = 'science-tech'),
      'Clean Code', 'Robert C. Martin', 24, 6, 250, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Prentice Hall', 2008, 464)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 21 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (22, (select id from categories where slug = 'science-tech'),
      'الكون في قشرة جوز', 'ستيفن هوكينغ', 9, 8, 120, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار الشروق', 2001, 216)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 22 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (23, (select id from categories where slug = 'kids-ya'),
      'الأمير الصغير', 'أنطوان دو سانت إكزوبيري', 4.5, 45, 640, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'دار الشروق', 1943, 96)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 23 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (24, (select id from categories where slug = 'kids-ya'),
      'Harry Potter and the Philosopher''s Stone', 'J.K. Rowling', 12, 28, 800, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Bloomsbury', 1997, 336)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 24 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (25, (select id from categories where slug = 'kids-ya'),
      'The Hunger Games', 'Suzanne Collins', 9, 0, 430, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'Scholastic', 2008, 374)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 25 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (26, (select id from categories where slug = 'notebook'),
      'دفتر ملاحظات أنيق (A5)', 'UniBooks', 3.5, 100, 220, 'assets/image/cov.jpg', 'وصف تجريبي للكتاب. سيأتي النص الحقيقي من قاعدة البيانات.', 'Arabic', 'UniBooks Stationery', 2026, 120)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 26 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (27, (select id from categories where slug = 'notebook'),
      'Dotted Journal', 'UniBooks', 5, 60, 180, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'UniBooks Stationery', 2026, 160)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 27 is saved";
}

$q = "insert into books (id, category_id, title, author, price, stock, sold_count,
      cover, description, language, publisher, year, pages)
      values (28, (select id from categories where slug = 'notebook'),
      'Planner 2027', 'UniBooks', 6.5, 40, 90, 'assets/image/cov.jpg', 'Sample description. The real text will come from the database.', 'English', 'UniBooks Stationery', 2026, 200)
      on duplicate key update description = values(description), sold_count = values(sold_count),
      language = values(language), publisher = values(publisher), year = values(year), pages = values(pages)";
if (mysqli_query($conn, $q)) {
    echo "<br>book 28 is saved";
}

// normal account
$name = "rena";
$email = "rena@unibooks.jo";
$hash = password_hash("rena@12345", PASSWORD_DEFAULT);
$role = "customer";

$stmt = mysqli_prepare($conn, "insert into users (name, email, password, role)
      values (?, ?, ?, ?)
      on duplicate key update password = values(password), role = values(role)");
mysqli_stmt_bind_param($stmt, "ssss", $name, $email, $hash, $role);
if (mysqli_stmt_execute($stmt)) {
    echo "<br>customer account is saved";}

// admin account
$name = "Admin";
$email = "admin@unibooks.jo";
$hash = password_hash("Admin@12345", PASSWORD_DEFAULT);
$role = "admin";

$stmt = mysqli_prepare($conn, "insert into users (name, email, password, role)
      values (?, ?, ?, ?)
      on duplicate key update password = values(password), role = values(role)");
mysqli_stmt_bind_param($stmt, "ssss", $name, $email, $hash, $role);
if (mysqli_stmt_execute($stmt)) {
    echo "<br>admin account is saved";}
?>
