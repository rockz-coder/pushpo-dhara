import { b, richBoth } from './tools'

/* The first articles of the blog: general knowledge for land buyers and facts of the project. */
export const POSTS = [
  {
    slug: 'check-land-papers-bangladesh',
    photo: 'site-gate',
    title: b(
      'How to check land papers in Bangladesh before you buy a plot',
      'প্লট কেনার আগে জমির কাগজ যাচাই করবেন যেভাবে',
    ),
    meta: {
      title: b('How to check land papers in Bangladesh', 'জমির কাগজ যাচাই করবেন যেভাবে'),
      description: b(
        'Khatian, mutation, deed, land tax receipt: which papers to ask for before you buy a plot in Bangladesh, and which office can confirm each one.',
        'খতিয়ান, নামজারি, দলিল, খাজনার রসিদ: প্লট কেনার আগে কোন কাগজ চাইবেন, আর কোন অফিসে তা যাচাই করবেন।',
      ),
    },
    content: richBoth(
      `A plot is only as good as its papers. You do not have to be a lawyer to ask the right questions. This list tells you what to ask for and where each paper can be checked.

## The papers to ask for

- **Deed of the seller and the deeds before it.** They show how the land came to the person or company that sells it. In Bangla the older ones are called bia deeds.
- **Khatian (porcha).** The record of rights. Ask for the CS, SA, RS and the latest survey, and see if the names follow each other.
- **Mutation (namjari) and DCR.** They show that the land is recorded in the name of the seller after the last sale.
- **Land tax receipt (dakhila).** It shows that the land development tax is paid.
- **Mouza map and layout plan.** They show where the plot is and what is next to it.

## Where to check them

1. Take the khatian and the mutation to the AC Land office of the upazila, or look them up on the land portal of the government.
2. Take the deed number to the sub-registry office and ask for a search. It shows if the land was sold or mortgaged before.
3. Compare the plot number on the deed, the khatian and the map. All three must be the same.

## Questions for a land developer

- Which registrations does the company have? Ask for the number and a copy.
- Who owns the land under my plot today, and when will the deed be in my name?
- What does the agreement say about the date of handover and about a delay?
- Who pays for land filling, roads and utilities?

## For Pushpo Eco City

Pushpodhara Properties Ltd. has National Housing Authority registration no. 62 and Bangladesh Land Developers Association registration no. 241, and a clearance from the Union Parishad. More than 100 sub-kabala deeds are registered, and you can ask to see the papers at the [head office](/contact).

## One last step

Give all copies to a lawyer that you choose yourself, before you pay. This guide is general information and does not replace legal advice.`,
      `কাগজ ঠিক থাকলে তবেই প্লট ঠিক। সঠিক প্রশ্ন করতে আইনজীবী হওয়ার দরকার নেই। কী কী কাগজ চাইবেন আর কোথায় তা যাচাই করবেন, এখানে তার তালিকা।

## যেসব কাগজ চাইবেন

- **বিক্রেতার দলিল ও আগের দলিল (বায়া দলিল)।** জমিটি বিক্রেতার হাতে কীভাবে এসেছে, এতে তা বোঝা যায়।
- **খতিয়ান (পর্চা)।** মালিকানার রেকর্ড। সিএস, এসএ, আরএস ও সর্বশেষ জরিপের খতিয়ান চান, নামের ধারাবাহিকতা মিলিয়ে দেখুন।
- **নামজারি ও ডিসিআর।** সর্বশেষ বিক্রির পর জমিটি বিক্রেতার নামে রেকর্ড হয়েছে কি না, তা দেখায়।
- **খাজনার রসিদ (দাখিলা)।** ভূমি উন্নয়ন কর পরিশোধের প্রমাণ।
- **মৌজা ম্যাপ ও লে-আউট প্ল্যান।** প্লটটি কোথায়, পাশে কী আছে, তা দেখায়।

## কোথায় যাচাই করবেন

১. খতিয়ান ও নামজারি নিয়ে উপজেলার এসি ল্যান্ড অফিসে যান, অথবা সরকারের ভূমি সেবা পোর্টালে মিলিয়ে নিন।
২. দলিল নম্বর নিয়ে সাব-রেজিস্ট্রি অফিসে তল্লাশি দিন। জমিটি আগে বিক্রি বা বন্ধক হয়েছে কি না, জানা যাবে।
৩. দলিল, খতিয়ান ও ম্যাপের দাগ নম্বর মেলান। তিনটিই এক হতে হবে।

## আবাসন কোম্পানিকে যা জিজ্ঞেস করবেন

- কোম্পানির কী কী নিবন্ধন আছে? নম্বর ও কপি চেয়ে নিন।
- আমার প্লটের জমির মালিক এখন কে, আর দলিল কবে আমার নামে হবে?
- হস্তান্তরের তারিখ আর দেরি হলে কী হবে, চুক্তিতে কী লেখা আছে?
- মাটি ভরাট, রাস্তা ও ইউটিলিটির খরচ কে দেবে?

## পুষ্প ইকো সিটির ক্ষেত্রে

পুষ্পধারা প্রপার্টিজ লিমিটেডের জাতীয় গৃহায়ন কর্তৃপক্ষের নিবন্ধন নম্বর ৬২, বাংলাদেশ ল্যান্ড ডেভেলপার্স অ্যাসোসিয়েশনের নিবন্ধন নম্বর ২৪১, আছে ইউনিয়ন পরিষদের ছাড়পত্র। ১০০-এর বেশি সাব-কবলা দলিল রেজিস্ট্রি হয়েছে। [প্রধান কার্যালয়ে](/bn/contact) কাগজগুলো দেখতে চাইতে পারেন।

## শেষ ধাপ

টাকা দেওয়ার আগে সব কপি নিজের পছন্দের আইনজীবীকে দিন। এই গাইড সাধারণ তথ্য, আইনি পরামর্শের বিকল্প নয়।`,
    ),
  },
  {
    slug: 'katha-bigha-decimal',
    photo: 'model-homes',
    title: b(
      'Katha, bigha and decimal: how large is your plot?',
      'কাঠা, বিঘা ও শতাংশ: আপনার প্লট কত বড়?',
    ),
    meta: {
      title: b('Katha, bigha and decimal in square feet', 'কাঠা, বিঘা ও শতাংশের হিসাব'),
      description: b(
        'One katha is 720 square feet or 1.65 decimal, and 20 katha make one bigha. With the front and depth of 3, 4, 5, 6, 10 and 20 katha plots.',
        'এক কাঠা ৭২০ বর্গফুট বা ১.৬৫ শতাংশ, ২০ কাঠায় এক বিঘা। সঙ্গে ৩, ৪, ৫, ৬, ১০ ও ২০ কাঠা প্লটের সামনে ও গভীরতার মাপ।',
      ),
    },
    content: richBoth(
      `Land in Bangladesh is sold in katha, recorded in decimal and spoken of in bigha. Here is how they fit together.

## The four numbers to remember

- 1 katha is 720 square feet.
- 1 katha is 1.65 decimal.
- 20 katha make 1 bigha.
- 1 bigha is 33 decimal.

The deed and the khatian show decimal, also called shotangsho. If you buy 5 katha, the deed should show about 8.25 decimal.

## What the sizes look like on the ground

These are the plot sizes in Pushpo Eco City, front by depth:

- 3 katha: 36 × 60 feet, 2,160 square feet
- 4 katha: 40 × 72 feet, 2,880 square feet
- 5 katha: 50 × 72 feet, 3,600 square feet
- 6 katha: 60 × 72 feet, 4,320 square feet
- 10 katha: 72 × 100 feet, 7,200 square feet
- 20 katha, 1 bigha: 144 × 100 feet, 14,400 square feet

## The front matters

Two plots of the same size can feel very different. A wider front gives you more light, an easier gate and more choice for the house. So ask for the front and the depth, not only for the number of katha.

## Try it with prices

On the page [Plots and prices](/plots-and-prices) you can pick a size and a place, corner or south facing for example, and see the price, the down payment and the monthly amount.`,
      `বাংলাদেশে জমি বিক্রি হয় কাঠায়, রেকর্ড হয় শতাংশে, আর মুখে বলা হয় বিঘায়। এগুলোর সম্পর্ক এখানে দেখে নিন।

## চারটি হিসাব মনে রাখুন

- ১ কাঠা মানে ৭২০ বর্গফুট।
- ১ কাঠা মানে ১.৬৫ শতাংশ।
- ২০ কাঠায় ১ বিঘা।
- ১ বিঘা মানে ৩৩ শতাংশ।

দলিল ও খতিয়ানে শতাংশ লেখা থাকে। ৫ কাঠা কিনলে দলিলে প্রায় ৮.২৫ শতাংশ থাকার কথা।

## মাটিতে মাপগুলো কেমন

পুষ্প ইকো সিটিতে প্লটের মাপ, সামনে × গভীরতা:

- ৩ কাঠা: ৩৬ × ৬০ ফুট, ২,১৬০ বর্গফুট
- ৪ কাঠা: ৪০ × ৭২ ফুট, ২,৮৮০ বর্গফুট
- ৫ কাঠা: ৫০ × ৭২ ফুট, ৩,৬০০ বর্গফুট
- ৬ কাঠা: ৬০ × ৭২ ফুট, ৪,৩২০ বর্গফুট
- ১০ কাঠা: ৭২ × ১০০ ফুট, ৭,২০০ বর্গফুট
- ২০ কাঠা, ১ বিঘা: ১৪৪ × ১০০ ফুট, ১৪,৪০০ বর্গফুট

## সামনের মাপটা গুরুত্বপূর্ণ

একই মাপের দুটি প্লট দেখতে একেবারে আলাদা হতে পারে। সামনে চওড়া হলে আলো বেশি, গেট বসানো সহজ, বাড়ির নকশায় সুযোগও বেশি। তাই শুধু কত কাঠা নয়, সামনে ও গভীরতা কত, তা-ও জেনে নিন।

## দামসহ দেখে নিন

[প্লট ও দাম](/bn/plots-and-prices) পাতায় মাপ আর অবস্থান, যেমন কর্নার বা দক্ষিণমুখী, বেছে নিলেই দাম, ডাউন পেমেন্ট ও মাসিক কিস্তি দেখতে পাবেন।`,
    ),
  },
  {
    slug: 'land-site-visit-checklist',
    photo: 'entry-road',
    title: b(
      'A morning at the site: what to look at before you book',
      'সাইটে এক সকাল: বুকিংয়ের আগে যা যা দেখবেন',
    ),
    meta: {
      title: b('Land site visit checklist for plot buyers', 'প্লট দেখতে গেলে যা যা খেয়াল করবেন'),
      description: b(
        'What to check when you visit a land project: the road, the height of the land, the neighbours, the boundary marks and the questions for the site office.',
        'জমির প্রকল্প দেখতে গেলে কী কী দেখবেন: রাস্তা, জমির উচ্চতা, আশপাশ, সীমানা চিহ্ন আর সাইট অফিসকে করার প্রশ্ন।',
      ),
    },
    content: richBoth(
      `A brochure shows the plan. A visit shows the place. Take half a day, take your family, and take this list.

## Before you leave

- Call and say which sector and plot size you want to see.
- Take the map of the sector. You can download it from the page [Brochure and maps](/brochure).
- Start at the hour when you would normally drive. Then you know the real travel time.

## On the way

Pushpo Eco City is beside the Dhaka–Mawa Highway at Sreenagar, on the right side as you drive to Mawa. It takes about 25 minutes from Zero Point, 30 from Malibagh and 40 from Farmgate.

## On the land

1. Find your block on the map, then find it on the ground.
2. Look for the boundary marks of the plot and walk along them.
3. Ask how high the land will be after filling, and look at the land next to it.
4. See how wide the road in front of the plot is today, and how wide it will be.
5. Ask what is planned on the four sides of the plot: homes, shops, a school, a lake.

## At the site office

- Which work is finished, and what comes next?
- When is the handover planned for my block?
- Can I have a written price with the date on it?

## Back at home

Write down what you saw on the same day and keep your photos together with the plot number. Then let a lawyer [check the papers](/blog/check-land-papers-bangladesh).

Ready to see it? [Choose a day](/contact#visit) and we will call you.`,
      `ব্রোশিওরে থাকে পরিকল্পনা, আসল জায়গাটা বোঝা যায় গিয়ে দেখলে। আধা দিন সময় নিন, পরিবারকে সঙ্গে নিন, আর এই তালিকাটা রাখুন।

## রওনা হওয়ার আগে

- ফোন করে বলুন কোন সেক্টর ও কত কাঠার প্লট দেখতে চান।
- সেক্টরের ম্যাপ সঙ্গে নিন। [ব্রোশিওর ও ম্যাপ](/bn/brochure) পাতা থেকে নামাতে পারবেন।
- সাধারণত যে সময়ে যাতায়াত করবেন, সেই সময়েই রওনা হোন। তাহলে আসল সময়টা বুঝবেন।

## পথে

পুষ্প ইকো সিটি শ্রীনগরে, ঢাকা–মাওয়া মহাসড়কের পাশে, মাওয়া যেতে হাতের ডানে। জিরো পয়েন্ট থেকে প্রায় ২৫ মিনিট, মালিবাগ থেকে ৩০, ফার্মগেট থেকে ৪০ মিনিট।

## জমিতে গিয়ে

১. আগে ম্যাপে, তারপর মাটিতে নিজের ব্লক খুঁজে নিন।
২. প্লটের সীমানা চিহ্ন দেখুন, চিহ্ন ধরে হেঁটে আসুন।
৩. ভরাটের পর জমি কতটা উঁচু হবে জেনে নিন, পাশের জমিও দেখুন।
৪. প্লটের সামনের রাস্তা এখন কত চওড়া, পরে কত হবে, দেখে নিন।
৫. প্লটের চার পাশে কী হবে জিজ্ঞেস করুন: বাড়ি, দোকান, স্কুল, নাকি লেক।

## সাইট অফিসে

- কোন কাজ শেষ, এরপর কোনটা?
- আমার ব্লকের হস্তান্তর কবে হওয়ার কথা?
- তারিখসহ লিখিত দাম পাওয়া যাবে?

## বাড়ি ফিরে

যা দেখলেন সেদিনই লিখে রাখুন, প্লট নম্বরসহ ছবি গুছিয়ে রাখুন। তারপর আইনজীবীকে দিয়ে [কাগজ যাচাই করান](/bn/blog/check-land-papers-bangladesh)।

দেখতে আসবেন? [দিন বেছে নিন](/bn/contact#visit), আমরা ফোন করব।`,
    ),
  },
]
