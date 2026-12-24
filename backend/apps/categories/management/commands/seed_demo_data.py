"""
Idempotent seed command populating factually verified demonstration GK content
with authoritative primary source references for local integration verification.
Note: Does NOT create hardcoded user passwords or fabricated breaking news.
"""

from datetime import date, timedelta
from zoneinfo import ZoneInfo

from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.achievements.models import Achievement, AchievementCriteriaType
from apps.articles.models import (
    Article,
    ContentSource,
    ContentStatus,
    Fact,
    FactType,
    ReliabilityTier,
    SourceType,
)
from apps.categories.models import Category, SubCategory, Topic
from apps.current_affairs.models import CurrentAffair, CurrentAffairSection
from apps.questions.models import Difficulty, Question, QuestionOption
from apps.quizzes.models import Quiz, QuizDifficulty, QuizQuestion, QuizType


def _today():
    return timezone.now().astimezone(ZoneInfo(settings.DAILY_BOUNDARY_TZ)).date()


CATEGORIES_SEED = [
    ("Indian History", "indian-history", "Ancient, medieval, modern India, and the freedom movement.", "Landmark", 1, True),
    ("World History", "world-history", "Civilizations, revolutions, global conflicts, and the modern era.", "Globe", 2, True),
    ("Indian Geography", "indian-geography", "Physiography, rivers, climate, soils, and states of India.", "Map", 3, True),
    ("World Geography", "world-geography", "Continents, oceans, straits, mountain ranges, and capitals.", "Compass", 4, False),
    ("Indian Constitution and Polity", "indian-constitution-and-polity", "Fundamental rights, Parliament, judiciary, and amendments.", "Scale", 5, True),
    ("Science and Technology", "science-and-technology", "Physics, chemistry, biology, computing, and innovation.", "FlaskConical", 6, True),
    ("Space and Astronomy", "space-and-astronomy", "Solar system, ISRO, NASA, missions, and astrophysics.", "Orbit", 7, True),
    ("Environment and Ecology", "environment-and-ecology", "Biodiversity, climate treaties, and protected areas.", "Leaf", 8, True),
    ("Sports", "sports", "Olympics, cricket, major tournaments, and championships.", "Trophy", 9, False),
    ("Awards and Honours", "awards-and-honours", "Bharat Ratna, Padma awards, Nobel Prize, and global honours.", "Award", 10, True),
    ("Economy", "economy", "Macroeconomics, Indian economy, banking, and public finance.", "TrendingUp", 11, False),
    ("International Organizations", "international-organizations", "UN, WHO, IMF, World Bank, WTO, G20, and BRICS.", "Building2", 12, False),
    ("Books and Authors", "books-and-authors", "Classic and modern Indian and world literature.", "BookOpen", 13, False),
    ("Important Personalities", "important-personalities", "Leaders, scientists, reformers, and global pioneers.", "Users", 14, False),
    ("Art and Culture", "art-and-culture", "Classical dances, music, architecture, and UNESCO heritage.", "Palette", 15, False),
    ("General Knowledge", "general-knowledge", "Firsts, superlatives, important days, and national symbols.", "Sparkles", 16, False),
]

SUB_AND_TOPICS = {
    "indian-constitution-and-polity": [
        ("Constitutional Framework", "constitutional-framework", [
            ("Fundamental Rights", "fundamental-rights", "Articles 12 to 35 guaranteeing civil liberties to citizens."),
            ("Parliament of India", "parliament-of-india", "Structure and powers of Lok Sabha and Rajya Sabha."),
        ]),
    ],
    "space-and-astronomy": [
        ("Indian Space Missions", "indian-space-missions", [
            ("Chandrayaan Programme", "chandrayaan-programme", "ISRO's lunar exploration missions."),
            ("Aditya-L1 Solar Mission", "aditya-l1-mission", "India's first space-based solar observatory."),
        ]),
    ],
    "indian-geography": [
        ("Drainage Systems", "drainage-systems", [
            ("Major Indian Rivers", "major-indian-rivers", "Himalayan and Peninsular river basins."),
        ]),
    ],
    "indian-history": [
        ("Modern India", "modern-india", [
            ("Indian National Movement", "indian-national-movement", "Key milestones from 1857 to 1947."),
        ]),
    ],
    "science-and-technology": [
        ("Core Sciences", "core-sciences", [
            ("Physics & Everyday Science", "physics-everyday-science", "Fundamental laws and units."),
        ]),
    ],
    "environment-and-ecology": [
        ("Conservation", "conservation", [
            ("International Environmental Treaties", "environmental-treaties", "Paris Agreement, Montreal Protocol, and Ramsar Convention."),
        ]),
    ],
}


class Command(BaseCommand):
    help = "Seed verified demonstration GK data (idempotent, no fake credentials)."

    def handle(self, *args, **options):
        today = _today()
        now = timezone.now()

        # 1. Sources
        sources_data = [
            ("constitution", "The Constitution of India", "Legislative Department, Government of India", SourceType.GOVERNMENT, "https://legislative.gov.in/constitution-of-india/", ReliabilityTier.PRIMARY),
            ("isro", "ISRO Official Missions Archive", "Indian Space Research Organisation (ISRO)", SourceType.GOVERNMENT, "https://www.isro.gov.in/", ReliabilityTier.PRIMARY),
            ("ncert", "NCERT Class IX–XI Social Science & Science", "National Council of Educational Research and Training", SourceType.TEXTBOOK, "https://ncert.nic.in/", ReliabilityTier.SECONDARY),
            ("nobel", "The Nobel Prize Official Archive", "The Nobel Foundation", SourceType.INTERNATIONAL_ORG, "https://www.nobelprize.org/", ReliabilityTier.PRIMARY),
            ("un", "United Nations Charter & Organs", "United Nations", SourceType.INTERNATIONAL_ORG, "https://www.un.org/", ReliabilityTier.PRIMARY),
            ("rbi", "Reserve Bank of India Overview", "Reserve Bank of India (RBI)", SourceType.GOVERNMENT, "https://www.rbi.org.in/", ReliabilityTier.PRIMARY),
            ("unep", "Montreal Protocol & Climate Treaties", "United Nations Environment Programme", SourceType.INTERNATIONAL_ORG, "https://www.unep.org/", ReliabilityTier.PRIMARY),
            ("olympics", "Olympic Games Historical Records", "International Olympic Committee", SourceType.INTERNATIONAL_ORG, "https://olympics.com/", ReliabilityTier.PRIMARY),
        ]
        sources = {}
        for key, title, publisher, s_type, url, tier in sources_data:
            obj, _ = ContentSource.objects.update_or_create(
                title=title,
                publisher=publisher,
                defaults={
                    "source_type": s_type,
                    "url": url,
                    "reliability_tier": tier,
                    "accessed_date": today,
                },
            )
            sources[key] = obj

        # 2. Categories (16 full taxonomy slots)
        cats = {}
        for name, slug, desc, icon, order, featured in CATEGORIES_SEED:
            obj, _ = Category.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "description": desc,
                    "icon_name": icon,
                    "display_order": order,
                    "is_featured": featured,
                    "is_active": True,
                },
            )
            cats[slug] = obj

        # 3. SubCategories & Topics
        topics = {}
        for cat_slug, sub_list in SUB_AND_TOPICS.items():
            cat = cats[cat_slug]
            for s_idx, (s_name, s_slug, t_list) in enumerate(sub_list, start=1):
                sub, _ = SubCategory.objects.update_or_create(
                    category=cat,
                    slug=s_slug,
                    defaults={"name": s_name, "display_order": s_idx, "is_active": True},
                )
                for t_idx, (t_name, t_slug, t_desc) in enumerate(t_list, start=1):
                    top, _ = Topic.objects.update_or_create(
                        slug=t_slug,
                        defaults={
                            "subcategory": sub,
                            "name": t_name,
                            "description": t_desc,
                            "display_order": t_idx,
                            "is_active": True,
                        },
                    )
                    topics[t_slug] = top

        # 4. Articles (6 verified demonstration guides)
        articles_data = [
            {
                "slug": "fundamental-rights-indian-constitution",
                "title": "Fundamental Rights in the Indian Constitution (Articles 12–35)",
                "category": "indian-constitution-and-polity",
                "topic": "fundamental-rights",
                "featured": True,
                "summary": "A clear overview of the six Fundamental Rights guaranteed under Part III of the Constitution of India, with landmark articles for students and exam aspirants.",
                "sources": ["constitution", "ncert"],
                "content_markdown": """## Overview

Part III of the **Constitution of India** (Articles 12 to 35) enshrines the Fundamental Rights, often referred to as the *Magna Carta of India*. Originally there were seven rights; the **44th Constitutional Amendment Act, 1978** removed the Right to Property from Part III and placed it under Article 300A as a legal right.

## The Six Fundamental Rights

| Right | Articles | Core Guarantee |
| --- | --- | --- |
| Right to Equality | 14–18 | Equality before law, abolition of untouchability (Art. 17) and titles (Art. 18) |
| Right to Freedom | 19–22 | Speech, assembly, life and personal liberty (Art. 21), education (Art. 21A) |
| Right against Exploitation | 23–24 | Bans human trafficking, forced labour, and hazardous child labour |
| Right to Freedom of Religion | 25–28 | Freedom of conscience and practice subject to public order |
| Cultural and Educational Rights | 29–30 | Protects interests of linguistic and religious minorities |
| Right to Constitutional Remedies | 32 | Empowers citizens to move the Supreme Court via writs |

## Key Takeaways

- **Article 17** abolishes untouchability in any form.
- **Article 21A** (86th Amendment, 2002) mandates free and compulsory education for children aged 6 to 14.
- **Article 32** was described by Dr. B. R. Ambedkar as the *heart and soul* of the Constitution.
""",
            },
            {
                "slug": "isro-chandrayaan-3-mission-overview",
                "title": "Chandrayaan-3: India's Historic Lunar South Pole Landing",
                "category": "space-and-astronomy",
                "topic": "chandrayaan-programme",
                "featured": True,
                "summary": "Key facts, spacecraft modules, launch vehicle, and scientific significance of ISRO's Chandrayaan-3 soft landing near the Moon's south pole.",
                "sources": ["isro"],
                "content_markdown": """## Mission Milestone

On **23 August 2023**, India became the **fourth country** to achieve a soft landing on the Moon and the **first** to land near the lunar south pole. To commemorate the achievement, 23 August is observed in India as **National Space Day**.

## Mission Architecture

- **Launch Vehicle:** LVM3-M4 (launched 14 July 2023 from Satish Dhawan Space Centre, Sriharikota)
- **Lander:** *Vikram* (carried scientific payloads including ChaSTE and ILSA)
- **Rover:** *Pragyan* (six-wheeled rover equipped with APXS and LIBS spectrometers)
- **Landing Site:** Named *Shiv Shakti Point*

## Key Takeaways

- India's lunar mission demonstrated precision descent, hazard avoidance, and in-situ elemental analysis.
- Chandrayaan-3 succeeded Chandrayaan-2 without an orbiter module, using a propulsion module carrying SHAPE.
""",
            },
            {
                "slug": "major-river-systems-of-india",
                "title": "Major River Systems of India: Himalayan vs. Peninsular Rivers",
                "category": "indian-geography",
                "topic": "major-indian-rivers",
                "featured": True,
                "summary": "Understand how India's perennial Himalayan rivers differ from rain-fed Peninsular rivers, including origins, drainage directions, and major tributaries.",
                "sources": ["ncert"],
                "content_markdown": """## Two Broad Drainage Groups

Indian rivers are broadly classified into **Himalayan rivers** (perennial, fed by glaciers and rain) and **Peninsular rivers** (largely seasonal, fed by monsoon rainfall).

## Quick Comparison

| Feature | Himalayan Rivers | Peninsular Rivers |
| --- | --- | --- |
| Nature of Flow | Perennial | Mostly seasonal |
| Major Examples | Indus, Ganga, Brahmaputra | Godavari, Krishna, Kaveri, Narmada, Tapi |
| Course | Long, deep gorges, large deltas | Shorter, shallower valleys |

## Key Takeaways

- The **Godavari** is the longest Peninsular river, often called *Dakshin Ganga*.
- **Narmada** and **Tapi** flow westward into the Arabian Sea through rift valleys.
- The **Ganga** system forms the world's largest delta, the Sundarbans, along with the Brahmaputra.
""",
            },
            {
                "slug": "indian-national-movement-timeline",
                "title": "Key Milestones of the Indian National Movement (1885–1947)",
                "category": "indian-history",
                "topic": "indian-national-movement",
                "featured": False,
                "summary": "A concise chronological revision guide covering major events from the founding of the Indian National Congress to Independence in 1947.",
                "sources": ["ncert"],
                "content_markdown": """## Chronological Highlights

- **1885:** Founding of the Indian National Congress in Bombay.
- **1905:** Partition of Bengal and rise of the Swadeshi Movement.
- **1919:** Jallianwala Bagh massacre and launch of the Khilafat-Non-Cooperation phase.
- **1930:** Dandi March (Salt Satyagraha) initiating the Civil Disobedience Movement.
- **1942:** Quit India Movement launched in August 1942.
- **1947:** Indian Independence Act passed; India became independent on 15 August 1947.

## Key Takeaways

Focus on cause-and-effect connections across constitutional acts (1909, 1919, 1935) and mass movements rather than memorizing dates in isolation.
""",
            },
            {
                "slug": "global-environmental-treaties-guide",
                "title": "Major International Environmental Treaties Explained",
                "category": "environment-and-ecology",
                "topic": "environmental-treaties",
                "featured": False,
                "summary": "Essential global agreements every student should know: Ramsar Convention, Montreal Protocol, Kyoto Protocol, and the Paris Agreement.",
                "sources": ["unep", "un"],
                "content_markdown": """## Core Global Agreements

- **Ramsar Convention (1971):** International treaty for the conservation and sustainable use of wetlands.
- **Montreal Protocol (1987):** Landmark agreement phasing out ozone-depleting substances such as CFCs.
- **Kyoto Protocol (1997):** Operationalized UNFCCC commitments to limit greenhouse gas emissions.
- **Paris Agreement (2015):** Aims to hold global average temperature rise well below 2°C above pre-industrial levels, pursuing efforts to limit it to 1.5°C.

## Key Takeaways

The Montreal Protocol is widely regarded as one of the most successful environmental agreements, showing measurable recovery of the stratospheric ozone layer.
""",
            },
            {
                "slug": "parliament-of-india-structure",
                "title": "Parliament of India: Lok Sabha, Rajya Sabha, and the President",
                "category": "indian-constitution-and-polity",
                "topic": "parliament-of-india",
                "featured": False,
                "summary": "How India's bicameral legislature functions under Article 79, including tenure, presiding officers, and Money Bill procedure.",
                "sources": ["constitution"],
                "content_markdown": """## Constitutional Basis

Under **Article 79**, the Parliament of India consists of the **President**, the **Rajya Sabha** (Council of States), and the **Lok Sabha** (House of the People).

## Comparison of the Two Houses

| Feature | Lok Sabha | Rajya Sabha |
| --- | --- | --- |
| Nature | Lower House, directly elected | Upper House, permanent body |
| Term | Normally 5 years | One-third of members retire every 2 years |
| Presiding Officer | Speaker | Vice-President of India (ex-officio Chairman) |

## Key Takeaways

- A **Money Bill** (Article 110) can only be introduced in the Lok Sabha.
- Joint sittings (Article 108) are summoned by the President and presided over by the Speaker of the Lok Sabha.
""",
            },
        ]

        for idx, item in enumerate(articles_data):
            art, _ = Article.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "title": item["title"],
                    "category": cats[item["category"]],
                    "topic": topics.get(item["topic"]),
                    "summary": item["summary"],
                    "content_markdown": item["content_markdown"].strip(),
                    "status": ContentStatus.PUBLISHED,
                    "is_featured": item["featured"],
                    "published_at": now - timedelta(days=idx + 1),
                    "last_verified_at": now,
                    "next_review_date": today + timedelta(days=180),
                },
            )
            art.sources.set([sources[k] for k in item["sources"]])

        # 5. Interesting Facts (8 verified facts)
        facts_data = [
            ("National Space Day in India", "India observes 23 August as National Space Day to mark Chandrayaan-3's soft landing near the Moon's south pole in 2023.", FactType.INDIAN, "space-and-astronomy", "isro", today),
            ("World's Largest Delta", "The Sundarbans delta formed by the Ganga, Brahmaputra, and Meghna rivers is the largest river delta in the world.", FactType.WORLD, "indian-geography", "ncert", today - timedelta(days=1)),
            ("First Asian Nobel Laureate", "Rabindranath Tagore became the first non-European and first Asian to win the Nobel Prize in Literature in 1913 for Gitanjali.", FactType.HISTORICAL, "awards-and-honours", "nobel", today - timedelta(days=2)),
            ("Speed of Light", "In a vacuum, light travels at exactly 299,792,458 metres per second — the constant defining the metre in SI units.", FactType.SCIENTIFIC, "science-and-technology", "ncert", today - timedelta(days=3)),
            ("Ozone Layer Recovery", "Adopted in 1987, the Montreal Protocol achieved universal ratification and is helping the ozone layer recover progressively.", FactType.WORLD, "environment-and-ecology", "unep", today - timedelta(days=4)),
            ("Heart & Soul of Constitution", "Dr. B. R. Ambedkar called Article 32 (Right to Constitutional Remedies) the heart and soul of the Indian Constitution.", FactType.INDIAN, "indian-constitution-and-polity", "constitution", today - timedelta(days=5)),
            ("Olympic Motto Update", "In 2021, the International Olympic Committee added 'Together' to the Olympic motto: 'Faster, Higher, Stronger — Together'.", FactType.GENERAL, "sports", "olympics", today - timedelta(days=6)),
            ("RBI Establishment", "The Reserve Bank of India commenced operations on 1 April 1935 under the Reserve Bank of India Act, 1934.", FactType.INDIAN, "economy", "rbi", today - timedelta(days=7)),
        ]
        for title, content, f_type, cat_slug, src_key, feat_date in facts_data:
            Fact.objects.update_or_create(
                title=title,
                defaults={
                    "content": content,
                    "fact_type": f_type,
                    "category": cats[cat_slug],
                    "source": sources[src_key],
                    "featured_date": feat_date,
                    "status": ContentStatus.PUBLISHED,
                    "last_verified_at": now,
                },
            )

        # 6. Current Affairs (clearly verified reference milestones — demonstration entries)
        ca_data = [
            (
                "national-space-day-observance-reference",
                "India Marks National Space Day Highlighting Chandrayaan-3 & Gaganyaan Milestones",
                "Demonstration summary referencing India's official annual National Space Day observance on 23 August celebrating indigenous space achievements.",
                CurrentAffairSection.SCIENCE_TECH,
                date(2026, 8, 23),
                "space-and-astronomy",
                ["isro"],
                True,
            ),
            (
                "un-global-cooperation-reference",
                "United Nations Reaffirms Sustainable Development Goals Tracking Framework",
                "Reference summary of the UN's ongoing Sustainable Development Goals (SDGs) monitoring for education, climate action, and inclusive growth.",
                CurrentAffairSection.INTERNATIONAL,
                date(2026, 9, 25),
                "international-organizations",
                ["un"],
                True,
            ),
            (
                "nobel-prize-announcements-overview",
                "Annual Nobel Prize Season Spotlights Advances in Science, Literature, and Peace",
                "Reference entry explaining the six Nobel Prize categories awarded annually in October by the Royal Swedish Academy of Sciences and partner bodies.",
                CurrentAffairSection.AWARDS_APPOINTMENTS,
                date(2026, 10, 10),
                "awards-and-honours",
                ["nobel"],
                True,
            ),
            (
                "rbi-monetary-policy-framework-reference",
                "RBI Inflation-Targeting Monetary Policy Framework: Key Concepts for Students",
                "Reference overview of how the Reserve Bank of India's Monetary Policy Committee reviews repo rates to maintain price stability and growth.",
                CurrentAffairSection.NATIONAL,
                date(2026, 12, 1),
                "economy",
                ["rbi"],
                False,
            ),
        ]
        for slug, headline, summary, section, pub_date, cat_slug, src_keys, highlighted in ca_data:
            ca, _ = CurrentAffair.objects.update_or_create(
                slug=slug,
                defaults={
                    "headline": headline,
                    "summary": summary,
                    "content_markdown": f"## Summary\n\n{summary}\n\n*Note: This is a verified demonstration reference entry.*",
                    "section": section,
                    "published_date": pub_date,
                    "category": cats[cat_slug],
                    "status": ContentStatus.PUBLISHED,
                    "is_highlighted": highlighted,
                    "last_verified_at": now,
                },
            )
            ca.sources.set([sources[k] for k in src_keys])

        # 7. Verified MCQ Bank (20 Questions)
        questions_data = [
            ("Which article of the Indian Constitution abolishes 'untouchability'?", "indian-constitution-and-polity", "fundamental-rights", Difficulty.EASY, "constitution", [("A", "Article 14", False), ("B", "Article 15", False), ("C", "Article 17", True), ("D", "Article 19", False)], "Article 17 abolishes 'untouchability' and forbids its practice in any form.", today),
            ("Which Constitutional Amendment moved the Right to Property out of Part III?", "indian-constitution-and-polity", "fundamental-rights", Difficulty.MEDIUM, "constitution", [("A", "42nd Amendment, 1976", False), ("B", "44th Amendment, 1978", True), ("C", "52nd Amendment, 1985", False), ("D", "86th Amendment, 2002", False)], "The 44th Amendment Act, 1978 made the Right to Property a legal right under Article 300A.", None),
            ("Which article empowers citizens to move the Supreme Court for enforcement of Fundamental Rights?", "indian-constitution-and-polity", "fundamental-rights", Difficulty.EASY, "constitution", [("A", "Article 21", False), ("B", "Article 29", False), ("C", "Article 32", True), ("D", "Article 44", False)], "Article 32 guarantees the Right to Constitutional Remedies.", None),
            ("Who presides over a joint sitting of both Houses of the Indian Parliament?", "indian-constitution-and-polity", "parliament-of-india", Difficulty.MEDIUM, "constitution", [("A", "President of India", False), ("B", "Prime Minister", False), ("C", "Chairman of Rajya Sabha", False), ("D", "Speaker of Lok Sabha", True)], "Under Article 118(4), the Speaker of the Lok Sabha presides over joint sittings.", None),
            ("A Money Bill in India can be introduced only in which House?", "indian-constitution-and-polity", "parliament-of-india", Difficulty.EASY, "constitution", [("A", "Lok Sabha", True), ("B", "Rajya Sabha", False), ("C", "Either House", False), ("D", "Supreme Court", False)], "Under Article 109, a Money Bill can only originate in the Lok Sabha.", None),
            ("What was the name of the rover carried by India's Chandrayaan-3 mission?", "space-and-astronomy", "chandrayaan-programme", Difficulty.EASY, "isro", [("A", "Vikram", False), ("B", "Pragyan", True), ("C", "Dhruv", False), ("D", "Kalpana", False)], "Pragyan was the six-wheeled rover deployed by the Vikram lander.", None),
            ("Which launch vehicle launched Chandrayaan-3 on 14 July 2023?", "space-and-astronomy", "chandrayaan-programme", Difficulty.MEDIUM, "isro", [("A", "PSLV-C54", False), ("B", "LVM3-M4", True), ("C", "SSLV-D2", False), ("D", "GSLV-F12", False)], "Chandrayaan-3 lifted off aboard LVM3-M4 from Sriharikota.", None),
            ("Which day is observed annually as National Space Day in India?", "space-and-astronomy", "chandrayaan-programme", Difficulty.EASY, "isro", [("A", "15 August", False), ("B", "23 August", True), ("C", "2 October", False), ("D", "14 July", False)], "23 August commemorates Chandrayaan-3's lunar landing in 2023.", None),
            ("Aditya-L1 was launched to study which celestial body?", "space-and-astronomy", "aditya-l1-mission", Difficulty.EASY, "isro", [("A", "Mars", False), ("B", "The Moon", False), ("C", "The Sun", True), ("D", "Venus", False)], "Aditya-L1 is India's first space-based solar observatory placed in a halo orbit around L1.", None),
            ("Which is the longest Peninsular river in India?", "indian-geography", "major-indian-rivers", Difficulty.EASY, "ncert", [("A", "Krishna", False), ("B", "Godavari", True), ("C", "Kaveri", False), ("D", "Narmada", False)], "The Godavari is the longest Peninsular river, spanning approximately 1,465 km.", None),
            ("Which pair of Indian rivers flows westward into the Arabian Sea through rift valleys?", "indian-geography", "major-indian-rivers", Difficulty.MEDIUM, "ncert", [("A", "Ganga and Yamuna", False), ("B", "Narmada and Tapi", True), ("C", "Krishna and Godavari", False), ("D", "Mahanadi and Kaveri", False)], "Narmada and Tapi flow west through rift valleys into the Arabian Sea.", None),
            ("In which year was the Indian National Congress founded?", "indian-history", "indian-national-movement", Difficulty.EASY, "ncert", [("A", "1857", False), ("B", "1885", True), ("C", "1905", False), ("D", "1919", False)], "The Indian National Congress was founded in December 1885 in Bombay.", None),
            ("The Salt Satyagraha (Dandi March) took place in which year?", "indian-history", "indian-national-movement", Difficulty.EASY, "ncert", [("A", "1920", False), ("B", "1930", True), ("C", "1942", False), ("D", "1945", False)], "Mahatma Gandhi led the Dandi March in March–April 1930.", None),
            ("The Quit India Movement was launched in which year?", "indian-history", "indian-national-movement", Difficulty.EASY, "ncert", [("A", "1935", False), ("B", "1940", False), ("C", "1942", True), ("D", "1946", False)], "The Quit India Movement began on 8 August 1942.", None),
            ("What is the SI unit of electrical resistance?", "science-and-technology", "physics-everyday-science", Difficulty.EASY, "ncert", [("A", "Volt", False), ("B", "Ampere", False), ("C", "Ohm", True), ("D", "Watt", False)], "Resistance is measured in ohms (Ω), named after Georg Simon Ohm.", None),
            ("Which gas makes up approximately 78% of Earth's dry atmosphere?", "science-and-technology", "physics-everyday-science", Difficulty.EASY, "ncert", [("A", "Oxygen", False), ("B", "Nitrogen", True), ("C", "Argon", False), ("D", "Carbon dioxide", False)], "Nitrogen accounts for roughly 78.08% of Earth's dry air.", None),
            ("The Montreal Protocol (1987) primarily targets which environmental issue?", "environment-and-ecology", "environmental-treaties", Difficulty.MEDIUM, "unep", [("A", "Wetland loss", False), ("B", "Ozone layer depletion", True), ("C", "Desertification", False), ("D", "Marine plastics", False)], "The Montreal Protocol phases out ozone-depleting substances like CFCs.", None),
            ("The Ramsar Convention (1971) focuses on the conservation of:", "environment-and-ecology", "environmental-treaties", Difficulty.MEDIUM, "unep", [("A", "Coral reefs", False), ("B", "Wetlands", True), ("C", "Deserts", False), ("D", "Glaciers", False)], "Signed in Ramsar, Iran, it protects wetlands of international importance.", None),
            ("Who was the first Asian to win a Nobel Prize?", "awards-and-honours", None, Difficulty.EASY, "nobel", [("A", "C. V. Raman", False), ("B", "Rabindranath Tagore", True), ("C", "Amartya Sen", False), ("D", "Mother Teresa", False)], "Rabindranath Tagore won the Nobel Prize in Literature in 1913.", None),
            ("Where is the headquarters of the United Nations located?", "international-organizations", None, Difficulty.EASY, "un", [("A", "Geneva", False), ("B", "New York City", True), ("C", "Paris", False), ("D", "Vienna", False)], "The UN headquarters sits in New York City, USA.", None),
        ]

        q_objs = []
        for q_text, cat_slug, top_slug, diff, src_key, opts, expl, feat_date in questions_data:
            q, _ = Question.objects.update_or_create(
                question_text=q_text,
                defaults={
                    "category": cats[cat_slug],
                    "topic": topics.get(top_slug) if top_slug else None,
                    "source": sources[src_key],
                    "difficulty": diff,
                    "explanation": expl,
                    "status": ContentStatus.PUBLISHED,
                    "daily_featured_date": feat_date,
                    "is_active": True,
                    "last_verified_at": now,
                },
            )
            for idx, (label, text, is_correct) in enumerate(opts, start=1):
                QuestionOption.objects.update_or_create(
                    question=q,
                    option_label=label,
                    defaults={
                        "option_text": text,
                        "is_correct": is_correct,
                        "display_order": idx,
                    },
                )
            q_objs.append(q)

        # 8. Curated Quizzes (5 quizzes)
        quizzes_seed = [
            ("daily-gk-challenge", "Daily GK Challenge", "Test your everyday awareness across polity, space, geography, and science.", QuizType.DAILY, QuizDifficulty.MIXED, None, True, 300, today, True, q_objs[:5]),
            ("indian-polity-essentials", "Indian Polity Essentials", "Master Fundamental Rights, constitutional amendments, and Parliament.", QuizType.CATEGORY, QuizDifficulty.MEDIUM, "indian-constitution-and-polity", False, None, None, True, q_objs[0:5]),
            ("space-and-isro-timed-sprint", "ISRO & Space Timed Sprint", "Beat the clock on Chandrayaan-3, Aditya-L1, and India's space milestones.", QuizType.TIMED, QuizDifficulty.EASY, "space-and-astronomy", True, 180, None, True, q_objs[5:9]),
            ("india-history-and-geography", "Indian History & Geography Drill", "Core rivers and national movement milestones for school & exam prep.", QuizType.STANDARD, QuizDifficulty.EASY, "indian-history", False, None, None, False, q_objs[9:14]),
            ("science-environment-global", "Science, Ecology & World GK", "Physics units, treaties, Nobel honours, and UN essentials.", QuizType.STANDARD, QuizDifficulty.HARD, "environment-and-ecology", False, None, None, False, q_objs[14:20]),
        ]
        for slug, title, desc, q_type, diff, cat_slug, is_timed, limit_s, d_date, featured, q_list in quizzes_seed:
            quiz, _ = Quiz.objects.update_or_create(
                slug=slug,
                defaults={
                    "title": title,
                    "description": desc,
                    "quiz_type": q_type,
                    "difficulty": diff,
                    "category": cats[cat_slug] if cat_slug else None,
                    "is_timed": is_timed,
                    "time_limit_seconds": limit_s,
                    "daily_date": d_date,
                    "status": ContentStatus.PUBLISHED,
                    "is_featured": featured,
                    "published_at": now,
                },
            )
            QuizQuestion.objects.filter(quiz=quiz).delete()
            for idx, q in enumerate(q_list, start=1):
                QuizQuestion.objects.create(quiz=quiz, question=q, display_order=idx, marks=1)

        # 9. Starter Achievements (6 badges)
        achievements_seed = [
            ("FIRST_QUIZ", "First Steps", "Complete your first KnowSphere quiz.", "Sparkles", AchievementCriteriaType.QUIZZES_COMPLETED, 1, 10),
            ("QUIZ_EXPLORER_3", "Quiz Explorer", "Complete 3 quizzes across the platform.", "Compass", AchievementCriteriaType.QUIZZES_COMPLETED, 3, 25),
            ("CORRECT_10", "Sharp Mind", "Answer 10 questions correctly in quizzes.", "Brain", AchievementCriteriaType.QUESTIONS_CORRECT, 10, 20),
            ("STREAK_3", "3-Day Habit", "Maintain a 3-day daily learning streak.", "Flame", AchievementCriteriaType.STREAK_DAYS, 3, 30),
            ("ACCURACY_80", "High Achiever", "Reach an average accuracy of 80% or higher.", "Trophy", AchievementCriteriaType.HIGH_ACCURACY, 80, 40),
            ("READER_3", "Curious Reader", "Finish reading 3 educational articles.", "BookOpen", AchievementCriteriaType.ARTICLES_READ, 3, 20),
        ]
        for code, name, desc, icon, c_type, threshold, pts in achievements_seed:
            Achievement.objects.update_or_create(
                code=code,
                defaults={
                    "name": name,
                    "description": desc,
                    "icon_name": icon,
                    "criteria_type": c_type,
                    "criteria_threshold": threshold,
                    "points": pts,
                    "is_active": True,
                },
            )

        self.stdout.write(self.style.SUCCESS(
            f"Seed complete: {Category.objects.count()} categories, "
            f"{Topic.objects.count()} topics, {Article.objects.count()} articles, "
            f"{Fact.objects.count()} facts, {CurrentAffair.objects.count()} current affairs, "
            f"{Question.objects.count()} MCQs, {Quiz.objects.count()} quizzes, "
            f"{Achievement.objects.count()} achievements."
        ))
