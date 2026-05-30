import { Role } from '@prisma/client'

import { hashPassword } from '../lib/auth/password'
import { db } from '../lib/db'

const categoryTree = [
  {
    name: 'Web Development',
    subcategories: [
      { name: 'Frontend Dev', skills: ['React', 'Vue.js', 'Angular', 'TypeScript', 'HTML/CSS'] },
      { name: 'Backend Dev', skills: ['Node.js', 'Python', 'PHP', 'Java', 'PostgreSQL'] },
      { name: 'Full Stack Dev', skills: ['Next.js', 'Prisma', 'REST APIs', 'GraphQL', 'Docker'] },
    ],
  },
  {
    name: 'Mobile Development',
    subcategories: [
      { name: 'iOS', skills: ['Swift', 'SwiftUI', 'UIKit'] },
      { name: 'Android', skills: ['Kotlin', 'Java', 'Jetpack Compose'] },
      { name: 'Cross-platform', skills: ['React Native', 'Flutter', 'Expo'] },
    ],
  },
  {
    name: 'Design & Creative',
    subcategories: [
      { name: 'UI/UX Design', skills: ['Figma', 'Wireframing', 'Prototyping'] },
      { name: 'Graphic Design', skills: ['Adobe Illustrator', 'Photoshop', 'Brand Design'] },
      { name: 'Logo Design', skills: ['Logo Design', 'Typography', 'Visual Identity'] },
    ],
  },
  {
    name: 'Writing & Translation',
    subcategories: [
      { name: 'Content Writing', skills: ['Blog Writing', 'Editing', 'Research'] },
      { name: 'Copywriting', skills: ['Landing Pages', 'Email Copy', 'Sales Copy'] },
      { name: 'SEO Writing', skills: ['Keyword Research', 'On-page SEO', 'Content Strategy'] },
    ],
  },
  {
    name: 'Digital Marketing',
    subcategories: [
      { name: 'SEO', skills: ['Technical SEO', 'Link Building', 'Analytics'] },
      { name: 'Social Media', skills: ['Instagram', 'LinkedIn', 'Content Calendar'] },
      { name: 'PPC Advertising', skills: ['Google Ads', 'Meta Ads', 'Conversion Tracking'] },
    ],
  },
  {
    name: 'Data & Analytics',
    subcategories: [
      { name: 'Data Analysis', skills: ['Excel', 'SQL', 'Power BI'] },
      { name: 'Machine Learning', skills: ['Python', 'TensorFlow', 'Data Modeling'] },
      { name: 'Business Intelligence', skills: ['Dashboards', 'ETL', 'Reporting'] },
    ],
  },
]

async function seedCategories() {
  for (const category of categoryTree) {
    const createdCategory = await db.category.upsert({
      where: { name: category.name },
      update: {},
      create: { name: category.name },
    })

    for (const subcategory of category.subcategories) {
      const createdSubcategory = await db.subcategory.upsert({
        where: {
          name_categoryId: {
            name: subcategory.name,
            categoryId: createdCategory.id,
          },
        },
        update: {},
        create: {
          name: subcategory.name,
          categoryId: createdCategory.id,
        },
      })

      for (const skill of subcategory.skills) {
        await db.skill.upsert({
          where: { name: skill },
          update: { subcategoryId: createdSubcategory.id },
          create: {
            name: skill,
            subcategoryId: createdSubcategory.id,
          },
        })
      }
    }
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL

  if (!email) {
    return
  }

  const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD ?? 'ChangeMe123!')

  await db.user.upsert({
    where: { email },
    update: { isAdmin: true },
    create: {
      email,
      name: 'Platform Admin',
      passwordHash,
      role: Role.CLIENT,
      isAdmin: true,
    },
  })
}

async function main() {
  await seedCategories()
  await seedAdmin()
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
