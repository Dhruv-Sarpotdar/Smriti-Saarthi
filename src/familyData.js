const defaultFamily = [

  // ========================================
  // YOU
  // ========================================

  {
    id: 1,

    name: 'Kamla Ji',

    relationship: 'You',

    photo: '👵',

    likes:
      'Gardening, devotional music',

    dislikes:
      'Very loud noises',

    studies:
      'Homemaker',

    occupation:
      'Homemaker',

    details:
      'You are at the centre of your family. Your family is always there for you.',

    parents: [2, 3],

    children: [4, 5]
  },


  // ========================================
  // PARENTS
  // ========================================

  {
    id: 2,

    name: 'Mohan',

    relationship: 'Father',

    photo: '👴',

    likes:
      'Gardening, morning walks',

    dislikes:
      'Very spicy food',

    studies:
      'Commerce',

    occupation:
      'Retired',

    details:
      'Your father. He loved spending time with the family.',

    parents: [8, 9],

    children: [1]
  },


  {
    id: 3,

    name: 'Savitri',

    relationship: 'Mother',

    photo: '👵',

    likes:
      'Cooking, music',

    dislikes:
      'Loud noises',

    studies:
      'Arts',

    occupation:
      'Homemaker',

    details:
      'Your mother. She enjoys spending time with the family.',

    parents: [],

    children: [1]
  },


  // ========================================
  // CHILDREN
  // ========================================

  {
    id: 4,

    name: 'Rajesh',

    relationship: 'Son',

    photo: '👨',

    likes:
      'Cricket, gardening',

    dislikes:
      'Very spicy food',

    studies:
      'Engineering',

    occupation:
      'Software Engineer',

    details:
      'Your son. He lives nearby and visits regularly.',

    parents: [1],

    children: [6]
  },


  {
    id: 5,

    name: 'Priya',

    relationship: 'Daughter',

    photo: '👩',

    likes:
      'Music, cooking',

    dislikes:
      'Loud noises',

    studies:
      'Medicine',

    occupation:
      'Doctor',

    details:
      'Your daughter. She calls regularly and enjoys spending time with family.',

    parents: [1],

    children: [7]
  },


  // ========================================
  // GRANDCHILDREN
  // ========================================

  {
    id: 6,

    name: 'Aarav',

    relationship: 'Grandson',

    photo: '👦',

    likes:
      'Football, cartoons',

    dislikes:
      'Vegetables',

    studies:
      'School',

    occupation:
      'Student',

    details:
      'Your grandson. He loves playing football.',

    parents: [4],

    children: []
  },


  {
    id: 7,

    name: 'Meera',

    relationship: 'Granddaughter',

    photo: '👧',

    likes:
      'Drawing, animals',

    dislikes:
      'Spicy food',

    studies:
      'School',

    occupation:
      'Student',

    details:
      'Your granddaughter. She enjoys drawing and reading.',

    parents: [5],

    children: []
  },


  // ========================================
  // GRANDPARENTS
  // ========================================

  {
    id: 8,

    name: 'Ramesh',

    relationship: 'Grandfather',

    photo: '👴',

    likes:
      'Walking, newspapers',

    dislikes:
      'Noise',

    studies:
      'Commerce',

    occupation:
      'Retired',

    details:
      'Your father’s father.',

    parents: [],

    children: [2]
  },


  {
    id: 9,

    name: 'Kamala',

    relationship: 'Grandmother',

    photo: '👵',

    likes:
      'Cooking, flowers',

    dislikes:
      'Crowds',

    studies:
      'Arts',

    occupation:
      'Homemaker',

    details:
      'Your father’s mother.',

    parents: [],

    children: [2]
  }

]


// ========================================
// GET FAMILY
// ========================================

export function getFamily() {

  const savedFamily =
    localStorage.getItem(
      'familyMembers'
    )


  if (savedFamily) {

    return JSON.parse(
      savedFamily
    )

  }


  localStorage.setItem(

    'familyMembers',

    JSON.stringify(
      defaultFamily
    )

  )


  return defaultFamily

}


// ========================================
// SAVE FAMILY
// ========================================

export function saveFamily(family) {

  localStorage.setItem(

    'familyMembers',

    JSON.stringify(
      family
    )

  )

}


// ========================================
// RESET FAMILY
// ========================================

export function resetFamily() {

  localStorage.removeItem(
    'familyMembers'
  )

  return getFamily()

}