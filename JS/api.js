/* بيانات تجريبية بنفس شكل JSON الي رح يرجعه PHP */
const SAMPLE_BOOKS = [
  { id: 1, title: 'سر الأسرار', author: 'Dan Brown', translator: 'Zeina Idris', price: 12,
    cover: '../assets/image/home/book1.jpg', pages: 584, year: 2025,
    publisher: 'الدار العربية للعلوم الناشرون', language: 'Arabic', category: 'Fiction & Novels',
    description: 'ضعي هون وصف الكتاب. الفقرات بتنفصل بسطر فاضي وبتنعرض زي ما هي.' },
  { id: 2, title: 'كل أزرق السماء', author: 'ميليسا دا كوستا', translator: 'روز مخلوط', price: 5,
    cover: '../assets/image/home/book2.jpg', pages: 420, year: 2022,
    publisher: 'اسم دار النشر', language: 'Arabic', category: 'Fiction & Novels',
    description: 'وصف تجريبي.' },
  { id: 3, title: 'أبي الذي أكره', author: 'د. عماد رشاد عثمان', translator: '', price: 4,
    cover: '../assets/image/home/book3.jpg', pages: 256, year: 2021,
    publisher: 'اسم دار النشر', language: 'Arabic', category: 'Psychology',
    description: 'وصف تجريبي.' },
];

/* هاتان الدالتان هما الوحيدتان الي بتتغيروا لما يجهز الباك إند */
async function getBestSellers() {
  // const res = await fetch('api/bestsellers.php?limit=8');
  // if (!res.ok) throw new Error('Request failed');
  // return await res.json();
  return SAMPLE_BOOKS;
}

async function getBook(id) {
  // const res = await fetch('api/book.php?id=' + encodeURIComponent(id));
  // if (!res.ok) throw new Error('Request failed');
  // return await res.json();
  return SAMPLE_BOOKS.find(b => String(b.id) === String(id)) ?? null;
}