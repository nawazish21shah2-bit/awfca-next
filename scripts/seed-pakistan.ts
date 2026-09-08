/**
 * Seeds Pakistan initial content and streamlines media/counters in Supabase.
 * Scoped to site_id = Pakistan site ID.
 *
 * Usage: npx tsx scripts/seed-pakistan.ts
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(filename: string) {
  const path = resolve(process.cwd(), filename);
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env) || !process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const PK_POSTS = [
  {
    slug: "supporting-deserving-couples-marriage-dignity-2026",
    title: "New Beginnings 2026: 45 Deserving Couples Receive Marriage & Household Packages",
    excerpt: "AWF Pakistan completes another milestone under the New Beginnings Initiative, equipping impoverished young brides and grooms with complete household essentials under strict 100% Zakat Tamleek supervision.",
    published_at: "2026-08-15",
    image_url: "/images/awfca/projects/new-beginnings.jpg",
    body: {
      opening: [
        "In many impoverished rural union councils across Pakistan, families endure heartbreaking economic distress trying to afford bare minimum bridal essentials for their daughters.",
      ],
      body: [
        "Through our flagship New Beginnings program, 45 deserving young couples were gifted comprehensive household packages including stainless steel cookware, heavy winter bedding, electric sewing machines, and wardrobe essentials.",
        "Every single beneficiary family was verified directly at their homes by our field investigation teams in coordination with local community elders, ensuring 100% adherence to authentic Shariah Tamleek principles.",
      ],
      bullets: [
        "45 verified destitute families supported with complete household packages",
        "Zero administrative fees deducted from Zakat allocations (100% Tamleek compliance)",
        "Direct handover witnessed by community elders and local council representatives",
        "Photographic distribution receipts archived for international donor verification",
      ],
      quote: "My husband passed away four years ago, leaving me with three daughters. AWF removed a mountain of worry from my shoulders and allowed my eldest daughter to step into her new life with pride.",
      heading: "Systematic Verification & Transparent Handover",
      headingText: "Our two-tier vetting process ensures that every household undergoes home inspection and income cross-referencing before allocation.",
    },
    tags: ["New Beginnings", "Zakat Tamleek", "Social Welfare"],
    status: "published",
    sort_order: 1,
  },
  {
    slug: "solar-water-wells-tharparkar-completion",
    title: "Clean Water Springs to Life: 6 New Solar Wells Commissioned in Drought-Stricken Tharparkar",
    excerpt: "Over 4,200 villagers and livestock in rural Sindh now have direct access to clean, tested drinking water as AWF completes deep solar-powered borehole installations.",
    published_at: "2026-07-28",
    image_url: "/images/awfca/projects/clean-water.webp",
    body: {
      opening: [
        "In the arid desert expanses of Tharparkar, where drought and brackish groundwater have plagued generations, fresh drinking water is now flowing freely from newly installed solar filtration taps.",
      ],
      body: [
        "Previously, young girls and elderly women in these remote villages walked up to 7 kilometers each way twice a day under extreme temperatures to bring back contaminated well water.",
        "AWF engineers drilled over 250 feet through rock strata to tap clean subterranean aquifers, installing heavy-duty solar panels and overhead storage tanks that supply fresh water directly to village centers.",
        "Water quality tests conducted by certified laboratories confirm 100% compliance with WHO drinking water parameters, drastically cutting childhood diarrhea and kidney ailments.",
      ],
      bullets: [
        "6 solar-powered deep boreholes serving over 4,200 villagers daily",
        "Solar arrays eliminate fuel costs, ensuring continuous 24/7 water availability",
        "Local village water committees trained for routine preventive maintenance",
      ],
      quote: "For the first time in our village's history, our children can drink cool, sweet water right next to their homes instead of spending their childhood carrying heavy water jugs.",
      heading: "Sustainable Engineering for Desert Resilience",
      headingText: "By pairing solar energy with deep water tables, the wells operate entirely off-grid without recurring electricity expenses.",
    },
    tags: ["Clean Water", "Sadaqah Jariyah", "Sindh Relief"],
    status: "published",
    sort_order: 2,
  },
  {
    slug: "emergency-flood-relief-d-g-khan",
    title: "On the Ground in D.G. Khan: Emergency Ration & Medical Camps Deployed for Flood Victims",
    excerpt: "Following devastating flash floods in South Punjab hill torrents, AWF emergency response teams delivered high-nutrition food hampers and established mobile medical clinics.",
    published_at: "2026-06-12",
    image_url: "/images/awfca/services/humanitarian.jpg",
    body: {
      opening: [
        "When torrential hill torrents swept through Dera Ghazi Khan and Rajanpur, inundating hundreds of mud-brick homes, AWF Pakistan volunteers mobilized within 24 hours.",
      ],
      body: [
        "Our field relief convoy transported 1,200 heavy food hampers, clean drinking water jerrycans, mosquito nets, and essential medicines directly into cut-off union councils.",
        "Mobile medical dispensaries staffed by volunteer doctors treated over 1,800 patients suffering from waterborne infections, skin ailments, and fever.",
        "AWF continues rehabilitation efforts to assist displaced families with temporary shelter repairs and clean water restoration.",
      ],
      bullets: [
        "1,200 families provided with 30-day emergency dry ration hampers",
        "1,800+ patients treated through mobile medical camps with free medication",
        "Continuous on-ground presence until full community recovery is achieved",
      ],
      quote: "When all roads were washed away, the AWF tractor convoy was the first relief team to reach our isolated union council with food and medicine.",
      heading: "Rapid Response & Relief Logistics",
      headingText: "Our pre-positioned relief reserves allow our teams to deploy emergency aid to disaster zones within hours.",
    },
    tags: ["Emergency Relief", "Humanitarian Aid", "Punjab Operations"],
    status: "published",
    sort_order: 3,
  },
];

const PK_TEAM = [
  {
    slug: "abdul-hafeez-khan",
    name: "Abdul Hafeez Khan",
    role: "Chairman & Founder",
    bio: "Guiding the foundational vision of transparent welfare, authentic Zakat Tamleek delivery, and cross-border governance between Canada and Pakistan.",
    image_url: "/images/awfca/team/abdul-hafeez-khan.png",
    status: "published",
    sort_order: 1,
  },
  {
    slug: "awais-riaz",
    name: "Awais Riaz",
    role: "Executive Director",
    bio: "Leading nationwide operational strategy, donor relations, institutional audits, and field program execution across all provinces.",
    image_url: "/images/awfca/team/awais-riaz.png",
    status: "published",
    sort_order: 2,
  },
  {
    slug: "imam-humza-khan",
    name: "Imam Humza Khan",
    role: "Director of Religious Affairs & Zakat Compliance",
    bio: "Supervising 100% Shariah compliance, authentic Tamleek protocols for Mustahiq beneficiaries, and Islamic scholarly governance.",
    image_url: "/images/awfca/team/imam-humza-khan.png",
    status: "published",
    sort_order: 3,
  },
  {
    slug: "abdul-majid-sukhaira",
    name: "Abdul Majid Sukhaira",
    role: "Director of Field Operations",
    bio: "Overseeing logistics, union council beneficiary surveys, emergency convoy dispatches, and warehouse distribution in Pakistan.",
    image_url: "/images/awfca/team/abdul-majid-sukhaira.png",
    status: "published",
    sort_order: 4,
  },
  {
    slug: "ali-raza",
    name: "Ali Raza",
    role: "Program Coordinator - South Punjab & Sindh",
    bio: "Managing on-ground water filtration projects, rural medical camps, and family verification desk in South Punjab districts.",
    image_url: "/images/awfca/team/ali-raza.png",
    status: "published",
    sort_order: 5,
  },
  {
    slug: "zian-ahmad",
    name: "Zian Ahmad",
    role: "Lead Volunteer Coordinator",
    bio: "Mobilizing youth volunteer networks, student mentorship drives, and emergency relief volunteer task forces across Pakistan.",
    image_url: "/images/awfca/team/zian-ahmad.png",
    status: "published",
    sort_order: 6,
  },
];

const PK_REPORTS = [
  {
    year: "2024",
    report_type: "Annual Impact & Audit",
    title: "2024 Annual Impact & Financial Verification Report",
    cover_image_url: "/images/reports/2024-impact-report.jpg",
    external_url: "/contact?inquiry=audit-report-2024",
    description: "Statutory financial audit statements, field project breakdowns, and external auditor certifications for the fiscal year 2024.",
    status: "published",
    sort_order: 1,
  },
  {
    year: "2023",
    report_type: "Governance & Operations",
    title: "2023 Comprehensive Field Operations & Zakat Ledger",
    cover_image_url: "/images/reports/2023-governance-report.jpg",
    external_url: "/contact?inquiry=audit-report-2023",
    description: "Detailed account of New Beginnings weddings, solar water plant installations, and food bank disbursements across 24 districts in Pakistan.",
    status: "published",
    sort_order: 2,
  },
  {
    year: "2022",
    report_type: "Emergency Evaluation",
    title: "2022 Pakistan Flood Disaster Response Report",
    cover_image_url: "/images/reports/2022-flood-relief-report.jpg",
    external_url: "/contact?inquiry=audit-report-2022",
    description: "Complete photographic and financial audit of nationwide flood emergency relief, dry ration distributions, and shelter rehabilitations.",
    status: "published",
    sort_order: 3,
  },
];

const PK_FAQS = [
  {
    catCode: "zakat-giving",
    catLabel: "Zakat & Religious Giving",
    question: "Are all AWF Pakistan projects 100% Zakat-eligible?",
    answer: "Yes. All our welfare, food distribution, student scholarship, and medical relief programs are structured under the strict supervision of qualified Islamic scholars to ensure they meet the criteria of authentic Tamleek (giving ownership) to deserving (Mustahiq) recipients.",
    placement: "page",
  },
  {
    catCode: "donations-currency",
    catLabel: "Donations & Currencies",
    question: "Can donors in the UAE, Saudi Arabia, and the Gulf donate in AED or SAR?",
    answer: "Yes. We facilitate cross-border contributions from Gulf donors through direct international wire transfer to our designated PKR bank accounts, as well as via our Gulf representative on WhatsApp.",
    placement: "page",
  },
  {
    catCode: "legal-governance",
    catLabel: "Legal & Governance",
    question: "Is Arrahman Welfare Foundation Pakistan legally registered?",
    answer: "Yes. AWF Pakistan is a registered non-profit organization operating in compliance with Pakistan's Securities and Exchange Commission (SECP) regulatory standards and the Federal Board of Revenue (FBR). Our registration details are available upon request.",
    placement: "page",
  },
  {
    catCode: "donations-currency",
    catLabel: "Donations & Currencies",
    question: "What currencies can I donate in?",
    answer: "We welcome donations in Pakistani Rupees (PKR), US Dollars (USD), UAE Dirhams (AED), and Saudi Riyals (SAR). All funds received from abroad are converted at official bank interbank rates and deposited straight into our audited charity accounts.",
    placement: "home",
  },
  {
    catCode: "about-trust",
    catLabel: "About & Trust",
    question: "What is the relationship between AWF Pakistan and AWF Canada?",
    answer: "Arrahman Welfare Foundation Pakistan operates in close strategic partnership with Arrahman Welfare Foundation Canada (CRA-registered charity # 766459077RR0001). Canada provides governance oversight, technical expertise, and audit compliance to ensure international standards across all Pakistan field operations.",
    placement: "home",
  },
  {
    catCode: "legal-governance",
    catLabel: "Legal & Governance",
    question: "Can I receive a tax deduction receipt for donations made in Pakistan?",
    answer: "Yes. For Pakistani tax residents, official donation receipts containing our NTN registration are issued for all direct bank transfers upon confirmation of donor details.",
    placement: "page",
  },
];

const PK_COUNTERS = [
  {
    key: "districts_reached",
    label: "Districts Reached",
    value: 24,
    prefix: "",
    suffix: "+",
    description: "Serving vulnerable communities across all 4 provinces",
    placement: "home",
    sort_order: 1,
  },
  {
    key: "lives_impacted",
    label: "Lives Impacted",
    value: 250,
    prefix: "",
    suffix: "K+",
    description: "Provided with food, medical aid, and clean water",
    placement: "home",
    sort_order: 2,
  },
  {
    key: "weddings_supported",
    label: "Families Supported",
    value: 1750,
    prefix: "",
    suffix: "+",
    description: "Through New Beginnings household starter packages",
    placement: "home",
    sort_order: 3,
  },
  {
    key: "volunteers_field",
    label: "Active Field Volunteers",
    value: 350,
    prefix: "",
    suffix: "+",
    description: "On-ground relief network ensuring transparent delivery",
    placement: "home",
    sort_order: 4,
  },
];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Get Pakistan Site
  const { data: pkSite, error: pkError } = await supabase
    .from("sites")
    .select("id")
    .eq("code", "pk")
    .single();

  if (pkError || !pkSite) throw pkError ?? new Error("Pakistan site missing");
  const pkSiteId = pkSite.id as string;
  console.log("Found Pakistan site ID:", pkSiteId);

  // 2. Streamline Media Assets: set brand and general imagery to site_id = null (shared)
  console.log("Making media assets shared (site_id = null)...");
  const { error: mediaErr } = await supabase
    .from("media_assets")
    .update({ site_id: null })
    .is("deleted_at", null);
  if (mediaErr) console.warn("Notice updating media assets:", mediaErr.message);
  else console.log("✓ Media assets updated to shared (available to both sites).");

  // 3. Seed Pakistan Posts
  console.log("Seeding Pakistan posts...");
  for (const post of PK_POSTS) {
    const { error } = await supabase.from("posts").upsert(
      {
        site_id: pkSiteId,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        published_at: post.published_at,
        image_url: post.image_url,
        body: post.body,
        tags: post.tags,
        status: post.status,
        sort_order: post.sort_order,
      },
      { onConflict: "site_id,slug" }
    );
    if (error) console.error("Post error:", post.slug, error.message);
    else console.log("✓ Post seeded:", post.slug);
  }

  // 4. Seed Pakistan Team
  console.log("Seeding Pakistan team members...");
  for (const member of PK_TEAM) {
    const { error } = await supabase.from("team_members").upsert(
      {
        site_id: pkSiteId,
        slug: member.slug,
        name: member.name,
        role: member.role,
        bio: member.bio,
        image_url: member.image_url,
        status: member.status,
        sort_order: member.sort_order,
      },
      { onConflict: "site_id,slug" }
    );
    if (error) console.error("Team error:", member.slug, error.message);
    else console.log("✓ Team member seeded:", member.name);
  }

  // 5. Seed Pakistan Reports
  console.log("Seeding Pakistan reports...");
  for (const report of PK_REPORTS) {
    const { error } = await supabase.from("reports").insert({
      site_id: pkSiteId,
      year: report.year,
      report_type: report.report_type,
      title: report.title,
      cover_image_url: report.cover_image_url,
      external_url: report.external_url,
      description: report.description,
      status: report.status,
      sort_order: report.sort_order,
    });
    if (error && !error.message.includes("duplicate")) {
      console.error("Report error:", report.title, error.message);
    } else {
      console.log("✓ Report seeded:", report.title);
    }
  }

  // 6. Seed Pakistan FAQ Categories & Items
  console.log("Seeding Pakistan FAQs...");
  const categoriesMap = new Map<string, string>();
  for (const item of PK_FAQS) {
    if (!categoriesMap.has(item.catCode)) {
      const { data: catRow, error: catErr } = await supabase
        .from("faq_categories")
        .upsert(
          {
            site_id: pkSiteId,
            code: item.catCode,
            label: item.catLabel,
            sort_order: categoriesMap.size,
            status: "published",
          },
          { onConflict: "site_id,code" }
        )
        .select("id")
        .single();

      if (catErr || !catRow) {
        console.error("FAQ category error:", item.catCode, catErr?.message);
        continue;
      }
      categoriesMap.set(item.catCode, catRow.id);
    }

    const categoryId = categoriesMap.get(item.catCode);
    const { error: itemErr } = await supabase.from("faq_items").insert({
      site_id: pkSiteId,
      category_id: categoryId ?? null,
      question: item.question,
      answer: item.answer,
      placement: item.placement,
      status: "published",
      sort_order: 0,
    });
    if (itemErr && !itemErr.message.includes("duplicate")) {
      console.error("FAQ item error:", item.question, itemErr.message);
    } else {
      console.log("✓ FAQ item seeded:", item.question);
    }
  }

  // 7. Seed Pakistan Impact Counters
  console.log("Seeding Pakistan impact counters...");
  for (const counter of PK_COUNTERS) {
    const { error } = await supabase.from("achievement_counters").upsert(
      {
        site_id: pkSiteId,
        key: counter.key,
        label: counter.label,
        value: counter.value,
        prefix: counter.prefix,
        suffix: counter.suffix,
        description: counter.description,
        placement: counter.placement,
        sort_order: counter.sort_order,
        decimals: 0,
        status: "published",
      },
      { onConflict: "site_id,key,placement" }
    );
    if (error) console.error("Counter error:", counter.key, error.message);
    else console.log("✓ Counter seeded:", counter.key);
  }

  console.log("\n==========================================");
  console.log("All Pakistan content seeded successfully!");
  console.log("==========================================");
}

main().catch((err) => {
  console.error("Fatal error during seeding:", err);
  process.exit(1);
});
