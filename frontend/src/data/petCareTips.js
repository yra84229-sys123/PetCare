const BASE_URL = import.meta.env.BASE_URL;

export const PET_CARE_TIPS = [
  {
    id: 'food-nutrition',
    number: '1',
    title: 'Food & Nutrition',
    icon: 'fas fa-utensils',
    badgeClass: 'bg-mint',
    image: `${BASE_URL}images/s4.jpg`,
    imageAlt: 'Healthy pet food and nutrition care',
    intro:
      "A balanced diet is essential for your pet's growth, energy, immune system, and overall health. Providing suitable food and maintaining healthy feeding habits can help prevent nutritional problems and obesity.",
    groups: [
      {
        subtitle: 'Healthy Feeding Tips',
        items: [
          "Choose high-quality, nutritionally complete food appropriate for your pet's species, age, size, and health.",
          'Puppies and kittens generally require more frequent meals than adult pets because they are still growing.',
          'Maintain a consistent feeding schedule to establish healthy eating habits.',
          'Provide fresh, clean drinking water throughout the day.',
          'Measure food portions to prevent overfeeding and unhealthy weight gain.',
          'Introduce new food gradually to reduce digestive problems.',
          'Limit treats and avoid feeding excessive human food.',
          'Clean food and water bowls daily.'
        ]
      },
      {
        subtitle: 'Dangerous Foods to Avoid',
        items: [
          'Chocolate: Contains substances that are toxic to dogs and cats.',
          'Grapes and raisins: Can cause serious kidney problems in dogs.',
          'Onions and garlic: Can damage red blood cells.',
          'Caffeine: Can affect the heart and nervous system.',
          'Cooked bones: Can splinter and cause choking or internal injuries.',
          'Xylitol: A sweetener that can cause life-threatening poisoning in dogs.',
          'Alcohol: Can cause serious poisoning.'
        ]
      }
    ],
    closingNote: 'Contact a veterinarian immediately if you suspect your pet has consumed something toxic.'
  },
  {
    id: 'daily-care-routine',
    number: '2',
    title: 'Daily Care Routine',
    icon: 'fas fa-sun',
    badgeClass: 'bg-peach',
    image: `${BASE_URL}images/bathing.jpg`,
    imageAlt: 'Daily grooming and care routine for pets',
    intro:
      'Establishing a consistent daily routine helps pets feel comfortable, secure, and less stressed. Regular feeding, exercise, hygiene, and rest contribute to a healthier lifestyle.',
    groups: [
      {
        subtitle: 'Morning Routine',
        items: [
          "Provide breakfast according to your pet's feeding requirements.",
          'Replace old drinking water with fresh water.',
          'Take your dog for a morning walk when the weather is suitable.',
          "Clean your cat's litter box.",
          "Observe your pet's appetite, energy, and behavior.",
          'Spend a few minutes interacting with your pet.'
        ]
      },
      {
        subtitle: 'Afternoon Routine',
        items: [
          'Check that clean drinking water is available.',
          'Provide interactive toys to prevent boredom.',
          'Encourage suitable indoor activities.',
          'Allow your pet to rest in a comfortable, shaded area.',
          'Avoid strenuous outdoor exercise during hot weather.',
          'Check your pet for unusual signs of discomfort.'
        ]
      },
      {
        subtitle: 'Evening Routine',
        items: [
          "Provide dinner according to your pet's feeding schedule.",
          'Clean food and water bowls.',
          'Take your dog for an evening walk when temperatures are comfortable.',
          "Brush your pet's fur when needed.",
          'Clean the toilet and sleeping areas.',
          'Prepare a peaceful environment for sleep.'
        ]
      }
    ],
    closingNote: "Adjust daily routines according to your pet's age, health, and individual needs."
  },
  {
    id: 'pet-safety',
    number: '3',
    title: 'Pet Safety',
    icon: 'fas fa-shield-alt',
    badgeClass: 'bg-yellow',
    image: `${BASE_URL}images/va.jpg`,
    imageAlt: 'Pet health and safety checkup',
    intro:
      'Pets are naturally curious and may encounter dangerous objects or situations. Creating a safe environment helps protect them from preventable injuries, poisoning, and accidents.',
    groups: [
      {
        subtitle: 'Indoor Safety',
        items: [
          'Store cleaning chemicals and household products in secure cabinets.',
          'Keep electrical cables away from pets that may chew them.',
          'Remove toxic plants, especially lilies from homes with cats.',
          'Keep human medications out of reach.',
          'Secure windows, balconies, and doors.',
          'Remove small objects that may cause choking.',
          'Keep rubbish bins securely closed.',
          "Provide safe toys suitable for your pet's size."
        ]
      },
      {
        subtitle: 'Outdoor Safety',
        items: [
          'Use a secure leash or harness when walking your dog.',
          'Supervise outdoor activities.',
          'Avoid walking on extremely hot pavement.',
          'Provide sufficient drinking water and shade.',
          'Use identification tags and consider microchipping.',
          'Avoid contact with unfamiliar aggressive animals.',
          'Never leave pets inside parked vehicles.',
          'Use a secure carrier when transporting cats.'
        ]
      },
      {
        subtitle: 'Emergency Warning Signs',
        lead: 'Seek immediate veterinary care if your pet experiences:',
        items: [
          'Difficulty breathing.',
          'Severe bleeding or serious injuries.',
          'Sudden collapse or unconsciousness.',
          'Seizures.',
          'Suspected poisoning.',
          'Repeated vomiting with weakness.',
          'Inability to urinate.',
          'Signs of heatstroke, such as excessive panting, weakness, or collapse.'
        ]
      }
    ],
    closingNote: 'Never give human medication to your pet without veterinary instructions.'
  },
  {
    id: 'behavior-training',
    number: '4',
    title: 'Pet Behavior & Training',
    icon: 'fas fa-brain',
    badgeClass: 'bg-purple',
    image: `${BASE_URL}images/s9.jpg`,
    imageAlt: 'Pet behavior and positive reinforcement training',
    intro:
      "Understanding your pet's behavior helps build trust, improve communication, and strengthen your relationship. Training should be based on patience, consistency, and positive reinforcement.",
    groups: [
      {
        subtitle: 'Dog Training Tips',
        items: [
          'Teach basic commands such as Sit, Stay, Come, and Leave It.',
          'Reward desirable behavior with treats, toys, or praise.',
          'Keep training sessions short and enjoyable.',
          'Establish consistent household rules.',
          'Practice toilet training using a regular schedule.',
          'Introduce new people and animals gradually and safely.',
          'Provide suitable exercise to reduce boredom.',
          'Avoid physical punishment and frightening training methods.'
        ]
      },
      {
        subtitle: 'Cat Behavior Tips',
        items: [
          'Provide scratching posts to support natural scratching behavior.',
          'Keep litter boxes clean and easily accessible.',
          'Provide climbing areas and comfortable hiding spaces.',
          'Use interactive toys to encourage natural hunting and play.',
          "Respect your cat's personal space.",
          'Introduce environmental changes gradually.',
          'Reward desirable behavior.',
          'Avoid forcing physical interaction.'
        ]
      },
      {
        subtitle: 'Understanding Body Language — Happy and Relaxed',
        items: [
          'Loose and comfortable body posture.',
          'Relaxed facial expressions.',
          'Comfortable movement.',
          'Voluntary interaction with people.'
        ]
      },
      {
        subtitle: 'Understanding Body Language — Scared or Nervous',
        items: [
          'Hiding or trembling.',
          'Lowered body posture.',
          'Tucked tail in dogs.',
          'Avoiding interaction.'
        ]
      },
      {
        subtitle: 'Understanding Body Language — Defensive or Stressed',
        items: [
          'Growling or hissing.',
          'Flattened ears.',
          'Stiff body posture.',
          'Attempting to move away.'
        ]
      }
    ],
    closingNote:
      'Always consider the situation when interpreting body language. Give stressed pets space and avoid forcing interaction.'
  },
  {
    id: 'first-time-owners',
    number: '5',
    title: 'First-Time Pet Owners',
    icon: 'fas fa-paw',
    badgeClass: 'bg-blue',
    image: `${BASE_URL}images/s8.jpg`,
    imageAlt: 'Welcoming a new pet home',
    intro:
      'Bringing a new pet home is an exciting responsibility. Preparing the right supplies and creating a welcoming environment will help your new companion adjust comfortably.',
    groups: [
      {
        subtitle: 'Essential Pet Supplies',
        items: [
          'Food and water bowls.',
          'Suitable and nutritionally complete pet food.',
          'Comfortable sleeping bed.',
          'Collar and identification tag.',
          'Leash or harness for dogs.',
          'Safe toys.',
          'Grooming brushes and pet-safe shampoo.',
          'Secure pet carrier.',
          'Litter box and litter for cats.',
          'Scratching post for cats.',
          'Waste bags for dogs.'
        ]
      },
      {
        subtitle: 'Before Bringing Your Pet Home',
        items: [
          'Prepare a quiet and comfortable sleeping area.',
          'Remove dangerous household objects.',
          'Purchase appropriate food and supplies.',
          'Secure doors, windows, and balconies.',
          'Discuss pet care responsibilities with family members.'
        ]
      },
      {
        subtitle: 'During the First Day',
        items: [
          'Allow your pet to explore at its own pace.',
          'Provide fresh food and water.',
          'Avoid overwhelming your pet with too many visitors.',
          'Introduce family members gradually.',
          'Provide a quiet place to rest.'
        ]
      },
      {
        subtitle: 'During the First Week',
        items: [
          'Establish feeding and sleeping routines.',
          'Begin appropriate toilet training.',
          'Spend quality time building trust.',
          'Observe eating habits and behavior.',
          'Arrange an initial veterinary appointment.'
        ]
      },
      {
        subtitle: 'Long-Term Responsibilities',
        items: [
          'Maintain regular veterinary checkups.',
          'Follow recommended vaccination and parasite prevention plans.',
          'Provide suitable daily exercise.',
          'Maintain proper nutrition and hygiene.',
          'Give your pet consistent attention, patience, and affection.'
        ]
      }
    ],
    closingNote: ''
  },
  {
    id: 'happiness-wellness',
    number: '6',
    title: 'Pet Happiness & Wellness',
    icon: 'fas fa-heart',
    badgeClass: 'bg-green',
    image: `${BASE_URL}images/boarding.jpg`,
    imageAlt: 'Happy and healthy pets resting comfortably',
    intro:
      'A happy pet needs more than food and shelter. Physical activity, emotional security, mental stimulation, and positive relationships are important for overall wellbeing.',
    groups: [
      {
        subtitle: 'Physical Wellness',
        items: [
          "Provide regular exercise appropriate for your pet's age and health.",
          'Maintain a healthy body weight.',
          'Encourage suitable physical activities.',
          'Provide comfortable sleeping and resting areas.',
          'Maintain healthy feeding habits.',
          'Arrange regular veterinary checkups.'
        ]
      },
      {
        subtitle: 'Mental Wellness',
        items: [
          'Provide interactive toys and food puzzles.',
          'Introduce safe new activities to prevent boredom.',
          'Allow pets to explore safe environments.',
          'Provide scratching and climbing areas for cats.',
          'Practice short and enjoyable training sessions.',
          'Rotate toys to maintain interest.'
        ]
      },
      {
        subtitle: 'Emotional Wellness',
        items: [
          'Spend quality time with your pet every day.',
          'Provide gentle attention and affection.',
          'Maintain consistent daily routines.',
          'Create a calm and peaceful home environment.',
          "Respect your pet's personal space.",
          'Avoid loud noises and unnecessary stress.',
          'Encourage safe socialization.'
        ]
      },
      {
        subtitle: 'Signs of a Happy and Healthy Pet',
        items: [
          'Normal appetite and drinking habits.',
          'Appropriate energy levels.',
          'Comfortable and relaxed sleeping habits.',
          'Interest in play and interaction.',
          'Healthy skin and coat.',
          'Normal toilet habits.',
          'Comfortable movement.'
        ]
      }
    ],
    closingNote:
      "Contact a veterinarian if you notice sudden or persistent changes in your pet's normal behavior or health."
  }
];
