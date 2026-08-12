import { site } from "@/data/site";
import { pageHeroImages } from "@/data/page-heroes";

export const programsPage = {
  hero: {
    title: "Projects that restore dignity and hope",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Our Projects", href: "/programs" },
    ],
    background: pageHeroImages.programs,
  },
  intro:
    "From food relief and education to healthcare and religious giving — every AWFCA project is designed for measurable, Zakat-eligible impact.",
  contact: {
    title: "Contact Us",
    text: "Join our growing community of supporters and explore ways to help AWFCA.",
    email: site.email,
  },
  expectImage: "/images/awfca/programs/expect.jpg",
  items: [
    {
      slug: "orphan-support-program",
      navLabel: "Orphan Support",
      category: "Social Welfare",
      title: "Orphan Support Program",
      image: "/images/awfca/programs/orphan-support.jpg",
      donateLink: "https://app.irm.io/awfca.ca/orphansupport",
      summary: [
        "The Orphan Support Program at Arrahman Welfare Foundation Canada is dedicated to providing a safe and nurturing environment for orphaned children in Chitral. Our program currently supports 120 orphaned children, offering them a comprehensive range of services designed to meet their physical, emotional, and educational needs. Our goal is to ensure that these children have the opportunities and resources they need to grow, learn, and thrive, despite the hardships they have faced.",
        "One of the core components of our program is providing nutritious meals to ensure that the children are receiving the food and nutrients necessary for their growth and development. Access to healthy food is often a challenge for orphaned children, which is why we prioritize providing balanced and nutritious meals every day.",
        "Education is another pillar of the Orphan Support Program. We believe that every child has the right to a quality education, and we are committed to providing these children with the tools and support they need to succeed academically. The children in our program receive access to formal schooling and learning resources to ensure they excel. We also work to foster their love for learning, empowering them to build bright futures through education.",
        "Providing a safe and secure shelter is essential for the well-being of the children in our care. In Kalash Valley, where resources are limited, many orphaned children face the risk of homelessness. Our program provides them with a safe home where they can grow, play, and rest without fear. The shelter is designed to be a warm, caring environment where they feel protected and supported, surrounded by compassionate caregivers who are dedicated to their well-being.",
        "In addition to meeting their basic needs, our Orphan Support Program places a strong emphasis on character building and emotional support. We recognize that orphaned children often face emotional and psychological challenges as a result of the loss of their parents. Through mentorship, and life skills training, we help these children build resilience, develop self-esteem, and foster strong moral values. By focusing on their character development, we ensure they grow up to become confident, caring, and responsible individuals.",
        "The Orphan Support Program is not just about providing for the children's immediate needs — it's about offering them a path to a brighter future. By ensuring they have access to food, education, safe shelter, and emotional support, we are helping these children build the foundation they need to succeed in life, regardless of the challenges they have faced. With your support, we can continue to make a lasting difference in the lives of these vulnerable children, helping them grow into the leaders of tomorrow.",
      ],
    },
    {
      slug: "student-scholarship-breaking-barriers-building-futures",
      navLabel: "Student Scholarship",
      category: "Education",
      title: "Student Scholarship: Breaking Barriers, Building Futures",
      image: "/images/awfca/programs/student-scholarship.jpg",
      donateLink: "https://app.irm.io/awfca.ca/studentscholarship",
      summary: [
        "At AWFCA, we believe that every child deserves access to quality education, regardless of financial background. Our Student Scholarship program provides deserving students with essential support, covering tuition fees, books, school uniforms, and academic supplies, ensuring they can pursue their education without financial stress.",
        "This initiative not only helps children stay in school but also encourages them to achieve their full potential without worrying about basic necessities. In addition to academics, we also support extracurricular sports activities, promoting physical and mental well-being for a well-rounded learning experience.",
        "By removing financial barriers and nurturing talent and confidence, we empower students to focus on their dreams, excel in their studies, and build a brighter future for themselves and their communities.",
      ],
    },
    {
      slug: "computer-training-institute",
      navLabel: "Computer Training",
      category: "Education",
      title: "Computer Training Institute: Empowering Through Digital Skills",
      image: "/images/awfca/programs/computer-training.jpg",
      donateLink: "https://app.irm.io/awfca.ca/computertraininginstitute",
      summary: [
        "In today's technology-driven world, digital literacy is essential for success. AWFCA's Computer Training Institute provides free computer education to equip students and job seekers with the skills they need to thrive in the modern workforce. Our institute offers hands-on training in basic computing, MS Office, graphic design, and other essential IT skills, enabling individuals to enhance their career prospects and bridge the digital divide.",
        "With qualified instructors, modern equipment, and a structured curriculum, we ensure that learners gain practical knowledge and technical expertise. By empowering individuals with computer proficiency, we open doors to better job opportunities, financial independence, and a brighter future for our communities.",
      ],
    },
    {
      slug: "mobile-health-unit",
      navLabel: "Mobile Health Unit",
      category: "Humanitarian Aid",
      title: "Mobile Health Unit",
      image: "/images/awfca/programs/mobile-health.jpg",
      donateLink: "https://app.irm.io/awfca.ca/mobilehealthoutreach",
      summary: [
        "Through our Mobile Health Unit, we bring hope and healing to the underserved communities of South Punjab, ensuring that no one is deprived of essential healthcare due to financial or geographical barriers.",
        "Our mission goes beyond just providing free medical check-ups, consultations, and treatments—we strive to educate individuals about preventive care, empowering them to take charge of their health. Our dedicated team of doctors and healthcare professionals works tirelessly to diagnose illnesses, distribute medicines, and offer compassionate care, treating each patient with dignity and respect.",
        "By reaching the most vulnerable, we are not just offering medical aid—we are building healthier, stronger communities for a better tomorrow.",
      ],
    },
    {
      slug: "new-beginnings-program",
      navLabel: "New Beginnings",
      category: "Social Welfare",
      title: "New Beginnings Program",
      image: "/images/awfca/programs/new-beginnings.jpg",
      donateLink: "https://app.irm.io/awfca.ca/newbeginningsprogram",
      summary: [
        "The New Beginnings Program helps financially challenged newlyweds start married life with dignity by providing essential household support.",
        "Through events across Pakistan, AWFCA works with local teams to help deserving couples begin a stronger chapter together.",
      ],
    },
    {
      slug: "collective-qurbani-project",
      navLabel: "Collective Qurbani",
      category: "Religious Giving",
      title: "Collective Qurbani Project: Bringing Eid's Blessings to Those in Need",
      image: "/images/awfca/programs/qurbani.jpg",
      donateLink: "https://app.irm.io/awfca.ca/collective_qurbani",
      summary: [
        "At Arrahman Welfare Foundation Canada, we believe that no one should be left behind during the joyous celebrations of Eid. Our Eid Gift Hamper program was created to ensure that struggling families, orphans, and vulnerable individuals can also experience the happiness, dignity, and unity that Eid brings. For many of those we serve, Eid can be a difficult reminder of their hardships — but with your support, we turn it into a day of joy, hope, and belonging.",
        "Each Eid Gift Hamper is thoughtfully packed with dry groceries, ingredients for special Eid desserts, and essential food items that help families prepare festive meals in their homes. Good food is a vital part of Eid celebrations, and by providing these ingredients, we enable families to create traditions, share meals, and strengthen their bonds. Feeling included in the joy of Eid is crucial for building self-worth, community connections, and emotional healing — especially for children who are growing up in difficult circumstances.",
        "Depending on the available funds and donations, we also include new clothes and shoes for children, helping them feel proud and excited, just like other children celebrating Eid. For many, these may be the only new clothes they receive all year. By gifting them something special, we give them more than material items — we give them memories, confidence, and the happiness of being seen and valued.",
      ],
    },
    {
      slug: "emergency-relief-fund",
      navLabel: "Emergency Relief",
      category: "Humanitarian Aid",
      title: "Emergency Relief Fund",
      image: "/images/awfca/programs/emergency-relief.jpg",
      donateLink: "https://app.irm.io/awfca.ca/emergencyrelieffund",
      summary: [
        "At Arrahman Welfare Foundation, we understand that disasters can strike anywhere, at any time, leaving communities in urgent need of assistance. Our Emergency Relief Fund is dedicated to providing rapid and effective support to those affected by natural disasters, conflict, and humanitarian crises around the world. Whether it's an earthquake, flood, conflict, or other emergencies, we are committed to ensuring that affected communities receive immediate aid to meet their most urgent needs.",
        "Our relief efforts include providing food aid, medical support, and safe shelter to those in crisis. In the past, we have delivered food supplies, medical care, and hygiene products to Palestine, where families were displaced by conflict. We also distributed dignity kits that included essential items like hygiene products for women and children, ensuring they maintain their dignity in the face of hardship.",
        "Currently, we are on the ground in Pakistan, where devastating floods have displaced countless families and destroyed entire communities. Through our Flood Relief Program, we are providing emergency food packs, clean drinking water, medical support, and temporary shelter to families who have lost their homes and livelihoods. Our goal is not only to respond to the immediate needs of those affected but also to help them begin the long journey of rebuilding their lives with hope and dignity.",
        "The Emergency Relief Fund is designed to respond to any country in need, regardless of location or situation. By contributing to this fund, you enable us to offer emergency food, medical care, safe shelter, and other necessities to those affected by disasters. Your support ensures that families in crisis receive the help they need to rebuild their lives with hope, safety, and dignity.",
        "When disaster strikes, your generosity helps us respond quickly to urgent situations, providing relief to those who need it most.",
      ],
    },
    {
      slug: "zakaat-fund",
      navLabel: "Zakaat Fund",
      category: "Religious Giving",
      title: "Zakaat Fund",
      image: "/images/awfca/programs/zakaat.jpg",
      donateLink: "https://app.irm.io/awfca.ca/zakaatfund",
      summary: [
        "At Arrahman Welfare Foundation Canada, we understand that Zakaat is not merely an obligation but a divine opportunity to purify wealth and contribute to the welfare of others. As one of the five pillars of Islam, Zakaat requires Muslims who possess a certain level of wealth to donate 2.5% of their savings annually to those in need. This powerful act of charity is not just a financial transaction; it is a profound form of worship and spiritual growth. Allah (SWT) tells us in the Qur'an: 'Take from their wealth a charity by which you purify them and cause them increase.' (Surah At-Tawbah 9:103). Zakaat serves as a reminder that wealth is a gift entrusted to us by Allah, and it is our duty to share it with those less fortunate.",
        "The essence of Zakaat lies in its ability to create balance within society by redistributing wealth and resources. This act of giving bridges the gap between the rich and the poor, offering support to those struggling with poverty, illness, and misfortune. Through Zakaat, we ensure that no one in our community is left behind. It provides a sense of justice and compassion, fostering a collective sense of responsibility and solidarity. The Prophet Muhammad (PBUH) said: 'The best of people are those who are most beneficial to others.'",
        "By giving your Zakaat through Arrahman Welfare Foundation, you ensure that your contribution reaches those who need it most, whether it's providing a nutritious meal, access to medical care, or supporting a child's education. Each donation helps uplift individuals and families, giving them the opportunity to improve their lives and their futures. Your Zakaat has the power to heal, rebuild, and inspire. It is a means of spreading peace, promoting justice, and ensuring that no one in need is overlooked. As you give, remember that you are investing not only in the lives of those less fortunate but also in your own spiritual growth.",
      ],
    },
    {
      slug: "sadaqah-tul-fitr",
      navLabel: "Sadaqah tul Fitr",
      category: "Religious Giving",
      title: "Sadaqah tul Fitr",
      image: "/images/awfca/programs/sadaqah-fitr.jpg",
      donateLink: "https://app.irm.io/awfca.ca/sadaqah-tul-fitr",
      summary: [
        "Sadaqah-tul-Fitr is a mandatory charity given before Eid al-Fitr to help those in need. It purifies the fast of those who have observed Ramadan and ensures that everyone, regardless of financial situation, can celebrate Eid with dignity.",
        "The amount for Sadaqah-tul-Fitr is typically the cost of staple food items, such as wheat or dates, ensuring that those in need can partake in the Eid celebration. It is usually given before the Eid prayer, allowing recipients to benefit from it during the holiday. At Arrahman Welfare Foundation, your donations provide meals and food packages to families facing financial hardships, making Eid more accessible to all.",
        "Sadaqah-tul-Fitr promotes unity, compassion, and social welfare by ensuring that the poor are not excluded from Eid celebrations. It allows Muslims to express gratitude, and strengthen community bonds. By fulfilling your obligation through Arrahman Welfare Foundation, your generosity supports vulnerable families, allowing them to enjoy the joy and blessings of Eid.",
      ],
    },
    {
      slug: "fidyaa",
      navLabel: "Fidyaa",
      category: "Religious Giving",
      title: "Fidyaa",
      image: "/images/awfca/programs/fidyaa.webp",
      donateLink: "https://app.irm.io/awfca.ca/fidyaa",
      summary: [
        "Fidyaa is a form of charity in Islam that provides compensation for those who are unable to fast during the holy month of Ramadan due to illness, old age, or other valid reasons. According to Islamic teachings, fasting during Ramadan is an obligatory act of worship for every adult Muslim. However, for those who are unable to fast because of health conditions, chronic illness, or other legitimate reasons, Fidyaa becomes an alternative way to fulfil this spiritual duty.",
        "Fidyaa is a means of making up for missed fasting days by providing a specific amount of food to those in need, or in some cases, giving monetary donations equivalent to the cost of feeding a poor person. The Prophet Muhammad (PBUH) said: 'If anyone is ill or on a journey, then an equal number of other days should be fasted, and for those who are unable to fast, they should feed a poor person for every missed day.' (Surah Al-Baqarah 2:184).",
        "At Arrahman Welfare Foundation, we make it simple for individuals to fulfil their Fidyaa obligations by facilitating donations that provide nutritious meals to those in need. Each year, we ensure that Fidyaa contributions directly reach marginalized communities, helping to feed the hungry and support families facing hardship.",
        "Whether it's offering a wholesome meal during Ramadan or distributing food to those in need throughout the year, your Fidyaa donations play a crucial role in making a meaningful difference in the lives of families who struggle to meet their basic needs. In addition to providing food, we occasionally distribute cash assistance to further support those in difficult circumstances.",
        "By contributing to our Fidyaa initiative, you are not only fulfilling your religious obligation but also helping to create a positive, lasting impact on the lives of those who need it most.",
      ],
    },
    {
      slug: "clean-water-project",
      navLabel: "Clean Water",
      category: "Humanitarian Aid",
      title: "Clean Water Project",
      image: "/images/awfca/programs/clean-water.webp",
      donateLink: "https://app.irm.io/awfca.ca/cleanwaterproject",
      summary: [
        "Water is life. It nourishes, heals, and sustains every living being on earth. It flows through our homes, our bodies, and our ecosystems—yet for millions of people around the world, clean water is still out of reach. In many communities, accessing safe water means walking for miles, digging into muddy pits, or drinking from polluted sources that carry disease and despair. Clean water should not be a luxury. It is a basic human right.",
        "According to the World Health Organization, over 2 billion people lack access to safely managed drinking water. That means every day, mothers are forced to give their children dirty water to drink. Girls are missing school to fetch water from distant sources. Families are falling ill from preventable diseases like cholera, typhoid, and diarrhea—some even losing loved ones to these illnesses. The burden of water insecurity is especially heavy on women and children. In many regions, it is their responsibility to collect water for the household. This often involves hours of walking under a hot sun, carrying heavy containers, and risking safety along dangerous routes. Time spent fetching water is time lost from education, work, or simply being a child.",
        "And the crisis doesn't end there. Contaminated water also means poor hygiene and sanitation. Without clean water, hospitals cannot safely treat patients. Schools cannot provide sanitary conditions for students. Communities remain trapped in cycles of illness and poverty, with little hope of breaking free.",
        "When a well is installed in a village or a water filtration system is set up in a school, everything changes. Children stay healthy. Women regain hours in their day. Farmers grow food. Entrepreneurs start small businesses. The ripple effect of clean water is profound—it reaches across health, education, gender equality, and economic growth. Access to clean water saves lives. It offers the chance to thrive, not just survive.",
        "Water is one of Allah's most precious creations. In the Qur'an, Allah says, 'And We made from water every living thing' (Surah Al-Anbiya 21:30). It is a blessing we often take for granted, yet it is a test of our gratitude and generosity. As people of faith, we are called not only to give thanks for our blessings but also to share them. Every time we turn on the tap, every time we drink without fear—we are reminded of a responsibility. A responsibility to ensure that others can enjoy this same simple, sacred act.",
        "Even the smallest contribution can make a world of difference. A few dollars can provide a family with safe drinking water for years. A single well can serve an entire community. Clean water projects are some of the most impactful, sustainable, and life-changing forms of charity.",
        "At Arrahman Welfare Foundation Canada, we believe that no one should suffer from thirst or disease because of something as basic as water. That's why we are committed to building and maintaining clean water projects in water-scarce communities around the world. From hand pumps in rural villages to deep wells in drought-hit regions, our efforts are focused on long-term access, safety, and dignity. Our Clean Water Project in Pakistan is built on three powerful solutions: Hand Pumps, Water Wells, and RO Water Filtration Plants. These projects not only provide safe and sustainable water supplies but also transform communities by improving health, education, and economic opportunities. Each project is fully monitored to ensure it remains operational and beneficial for years to come. Every donation you make is a ripple that creates waves of change, helping us bring clean water to those who need it most.",
      ],
    },
    {
      slug: "food-bank",
      navLabel: "Food Bank",
      category: "Humanitarian Aid",
      title: "Food Bank",
      image: "/images/awfca/programs/food-bank.jpg",
      donateLink: "https://app.irm.io/awfca.ca/_foodbank_",
      summary: [
        "At Arrahman Welfare Foundation Canada, we recognize that access to food is not just a necessity, but a fundamental human right. With the increasing challenges faced by vulnerable communities, such as rising living costs and economic inequality, food insecurity has become an urgent issue that impacts individuals and families. As part of our ongoing commitment to fighting hunger and poverty, we provide fresh, nutritious meals, essential groceries, and comprehensive community support. Our mission goes beyond simply providing food – it's about offering dignity, compassion, and a sense of belonging to those who need it most. Through a variety of food assistance programs, we work to ensure that no one has to go to bed hungry.",
        "One of our efforts is the Dastarkhwan initiative. This program serves as a beacon of hope and community, where individuals and families, regardless of their background, can come together and share in the warmth of a freshly prepared meal. The Dastarkhwan is a place where people are welcomed with open arms, treated with respect, and fed with love and care. This initiative isn't just about serving food; it's about building a community where everyone belongs. These gatherings provide a space to connect, share stories, and offer mutual support in times of hardship. Each meal shared at the Dastarkhwan is a reminder that kindness and generosity have the power to change lives, uplift spirits, and strengthen the bonds of society.",
        "For families who are struggling to make ends meet, we offer Monthly Rations delivered to their doorsteps to ensure consistent access to nutritious food. These carefully selected packages include essential staples like rice, flour, lentils, beans, sugar, cooking oil, and other household necessities, providing families with the basics they need to feed their loved ones throughout the month. This support alleviates the financial stress many families face and allows them to focus on other critical needs such as health, education, and securing a better future. By helping families meet their basic nutritional needs, we empower them to thrive in other areas of life.",
        "Additionally, our Hot Meal Distribution program is designed to bring freshly prepared food to individuals and communities who are most in need. We specifically target underserved neighborhoods where food insecurity is prevalent, as well as individuals who are experiencing homelessness, low-income households, and vulnerable seniors. Our dedicated team of volunteers, partners, and staff work tirelessly to prepare and distribute these meals, ensuring that the most vulnerable individuals receive not only food but also a sense of dignity and care.",
        "The importance of these initiatives cannot be overstated. Food insecurity affects millions of people all around the world, and it has far-reaching consequences on physical and mental health, education, and overall well-being. Hunger doesn't just lead to malnutrition; it also leads to emotional distress, depression, and an inability to focus or thrive in life. By supporting programs like Dastarkhwan, Monthly Rations, and Hot Meal Distribution, we are not only addressing the immediate need for food but also promoting social inclusion, wellbeing, and community solidarity. Our work is about offering hope to those in crisis and showing them that they are not alone.",
      ],
    },
    {
      slug: "free-medical-dispensary",
      navLabel: "Medical Dispensary",
      category: "Humanitarian Aid",
      title: "Free Medical Dispensary: Accessible Healthcare for a Healthier Future",
      image: "/images/awfca/programs/medical-dispensary.jpg",
      donateLink: "https://app.irm.io/awfca.ca/medicaldispensaryfund",
      summary: [
        "At Arrahman Welfare Foundation Canada, we believe that access to quality healthcare is a fundamental right, not a privilege. Our Medical Dispensary, located in Tehsil Sadiqabad, District Rahim Yar Khan, is a vital initiative that delivers free, accessible, and high-quality healthcare services to underserved communities in Pakistan.",
        "Open daily from 4 PM to 9 PM, our dispensary is a lifeline for individuals and families who face barriers to proper medical care. We offer a comprehensive range of services, including general health check-ups, blood work, and consultations, all provided by a team of qualified doctors and skilled technicians.",
        "Our dedicated medical team is experienced in general medicine and committed to delivering compassionate, professional care. Technicians at the dispensary ensure accurate diagnostic testing to support informed treatment planning. All staff members uphold high standards of medical care, with attention to each patient's unique health needs.",
        "The dispensary serves as a trusted community healthcare resource, offering a welcoming and comfortable environment for individuals and families to seek care without the burden of cost. We believe in not only treating illnesses but also promoting long-term health and well-being through regular check-ups and early detection.",
        "Through the continued operation and expansion of our Medical Dispensary, we aim to strengthen the local health infrastructure and improve the quality of life for countless individuals. With your support, we can continue to provide essential healthcare services and ensure that everyone has access to the care they deserve.",
      ],
    },
    {
      slug: "ramadan-hamper",
      navLabel: "Ramadan Hamper",
      category: "Religious Giving",
      title: "Ramadan Hamper",
      image: "/images/awfca/programs/ramadan-hamper.jpg",
      donateLink: "https://app.irm.io/awfca.ca/ramadan_hamper",
      summary: [
        "Every year, during the blessed month of Ramadan, AWFCA organizes the Ramadan Hamper project to support underprivileged families, widows, and those in need, ensuring they can observe this sacred month with dignity and peace. Our initiative reaches hundreds of deserving households, providing them with essential food supplies to sustain them throughout Ramadan.",
        "Each carefully prepared hamper contains staple food items such as flour, rice, lentils, sugar, oil etc—ensuring that families have everything they need for Suhoor and Iftar. By alleviating food insecurity, we allow families to focus on their spiritual devotion rather than worrying about their next meal.",
        "Through the Ramadan Hamper project, we strive to spread compassion, strengthen community bonds, and uphold the true spirit of Ramadan—ensuring that no one goes hungry and that every home is filled with hope, blessings, and the joy of giving.",
      ],
    },
    {
      slug: "eid-gift-hampers",
      navLabel: "Eid Gift Hampers",
      category: "Religious Giving",
      title: "Eid Gift Hampers",
      image: "/images/awfca/programs/eid-gifts.jpg",
      donateLink: "https://app.irm.io/awfca.ca/eidgifthampers",
      summary: [
        "At Arrahman Welfare Foundation Canada, we believe that no one should be left behind during the joyous celebrations of Eid. Our Eid Gift Hamper program was created to ensure that struggling families, orphans, and vulnerable individuals can also experience the happiness, dignity, and unity that Eid brings. For many of those we serve, Eid can be a difficult reminder of their hardships — but with your support, we turn it into a day of joy, hope, and belonging.",
        "Each Eid Gift Hamper is thoughtfully packed with dry groceries, ingredients for special Eid desserts, and essential food items that help families prepare festive meals in their homes. Good food is a vital part of Eid celebrations, and by providing these ingredients, we enable families to create traditions, share meals, and strengthen their bonds. Feeling included in the joy of Eid is crucial for building self-worth, community connections, and emotional healing — especially for children who are growing up in difficult circumstances.",
        "Depending on the available funds and donations, we also include new clothes and shoes for children, helping them feel proud and excited, just like other children celebrating Eid. For many, these may be the only new clothes they receive all year. By gifting them something special, we give them more than material items — we give them memories, confidence, and the happiness of being seen and valued.",
      ],
    },
    {
      slug: "helping-hands-campaign",
      navLabel: "Helping Hands",
      category: "Social Welfare",
      title: "Helping Hands Campaign",
      image: "/images/awfca/programs/helping-hands.jpg",
      donateLink: "https://app.irm.io/awfca.ca/helpinghandscampaign",
      summary: [
        "At AWFCA, we believe that change begins with one hand reaching out to another. Through our Helping Hands Campaign, you can be part of a growing movement of generosity, where compassion and community care come together to create meaningful change. This campaign is designed to give our foundation the flexibility to support a wide range of life-changing initiatives, helping us respond quickly to urgent needs, serve more people, and make a lasting impact in the communities we serve.",
        "Helping Hands is a general donation fund, dedicated to supporting all our projects — whether providing food for families in need, responding to emergencies, supporting educational programs, or funding long-term development initiatives. When you donate to the Helping Hands Campaign, you are enabling us to act swiftly and decisively, ensuring that we can reach the most vulnerable individuals and families. Your contributions will help bridge the gap for people facing hardships — from those experiencing food insecurity to communities struggling in the aftermath of natural disasters.",
        "Every hand that reaches out makes a difference. Whether it's offering a meal, providing a safe place to sleep, or just showing someone that they are not forgotten, your contribution is powerful. Donate today to the Helping Hands Campaign — because when we come together, there's no limit to what we can achieve.",
      ],
    },
  ],
  detail: {
    expect: {
      title: "What to expect",
      text: "Supporters can expect compassionate delivery, transparent updates, and programs designed to restore dignity for families in need.",
      items: [
        {
          title: "Community-Centered Delivery",
          text: "Programs are guided by real community needs and delivered with local partners and volunteers.",
        },
        {
          title: "Accountable Stewardship",
          text: "We focus on clear reporting, responsible fund use, and measurable impact for every campaign.",
        },
      ],
    },
    how: {
      title: "How we work",
      text: "We follow a structured approach: understand community needs, deliver practical solutions, and report impact with transparency.",
      items: [
        {
          question: "01. Identify Community Needs",
          answer:
            "We begin by understanding the real challenges faced by communities through field insight, local partners, and direct engagement so solutions stay relevant and impactful.",
        },
        {
          question: "02. Plan & Implement Programs",
          answer:
            "We design practical programs across humanitarian aid, education, social welfare, and religious giving, then deliver them with volunteers and trusted partners.",
        },
        {
          question: "03. Monitor & Share Impact",
          answer:
            "We track outcomes, publish updates and reports, and keep supporters informed so generosity remains connected to measurable change.",
        },
      ],
    },
    faq: {
      title: "Frequently asked questions",
      text: "Learn how AWFCA programs work, how donations are used, and how you can support verified community projects with confidence.",
    },
  },
} as const;

export type ProgramItem = (typeof programsPage.items)[number];

export function getProgram(slug: string) {
  return programsPage.items.find((item) => item.slug === slug);
}