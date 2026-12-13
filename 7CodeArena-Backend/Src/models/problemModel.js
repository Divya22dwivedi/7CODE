const mongoose = require('mongoose');
const { Schema } = mongoose;

const problemSchema = new Schema({

    // Unique Problem ID for display & matchmaking (e.g. #101)
    problemNumber: {
        type: Number,
        unique: true,
        sparse: true,
        index: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },
    
    description: {
        type: String,
        required: true
    },

    difficulty: {
        type: String,
        enum: ['Basic', 'Easy', 'Medium', 'Hard'],
        required: true,
        default: "Easy",
        index: true
    },

    tags: {
        type: [String],
        enum: [
            'Basic', 'Maths', 'Pattern Printing', 'Arrays', 'Sliding Window', 'Two Pointer', 'Strings', '2D Arrays(Matrix)',
            'Searching', 'Sorting', 'Backtracking', 'Linked List', 'Double Linked List',
            'Stacks', 'Queues', 'Recursion', 'Greedy', 'Tree', 'Binary Trees', 'Binary Search Trees(BST)', 'Heaps', 'Hashing',
            'Graphs', 'Tries', 'DP', 'Bit Manipulation', 'Segment Trees'
        ],
        required: true,
        validate: {
            validator: arr => Array.isArray(arr) && arr.length > 0,
            message: "At least one tag is required"
        },
        index: true
    },

    // Company tags (Dynamic string list without enum restrictions)
    companies: {
        type: [String],
        enum: [
            'Accenture', 'Adobe', 'Airbnb', 'Akuna Capital', 'AMD', 'American Express', 
            'Anthropic', 'Apple', 'Arcesium', 'Atlassian', 'Barclays', 'BharatPe', 
            'Blinkit', 'Block', 'Bloomberg', 'Broadcom', 'ByteDance', 'Canva', 
            'Capital One', 'Cisco', 'Citadel', 'Citibank', 'ClearTax', 'Cloudflare', 
            'Cognizant', 'Coinbase', 'CRED', 'Credit Suisse', 'Databricks', 'DE Shaw', 
            'Delhivery', 'DoorDash', 'Dream11', 'Dropbox', 'eBay', 'Ericsson', 
            'Expedia', 'Fidelity', 'Flipkart', 'GitHub', 'GitLab', 'Goldman Sachs', 
            'Google', 'Grab', 'Groww', 'HCL', 'HRT', 'IBM', 'Infosys', 'InMobi', 
            'Intel', 'Intuit', 'Jane Street', 'JPMorgan Chase', 'LinkedIn', 'LTIMindtree', 
            'Lyft', 'MakeMyTrip', 'Mastercard', 'MediaTek', 'Meesho', 'Meta', 
            'Microsoft', 'Morgan Stanley', 'Myntra', 'Netflix', 'Nokia', 'Nutanix', 
            'Nvidia', 'Nykaa', 'Ola', 'OpenAI', 'Optiver', 'Oracle', 'OYO', 'Palantir', 
            'PayPal', 'Paytm', 'PhonePe', 'Pinterest', 'Postman', 'Qualcomm', 
            'Razorpay', 'Reddit', 'Robinhood', 'Salesforce', 'Samsung', 'SAP', 
            'ServiceNow', 'ShareChat', 'Shopify', 'Slack', 'Snap', 'Snowflake', 
            'Spotify', 'Stripe', 'Swiggy', 'Target', 'TCS', 'Tech Mahindra', 
            'Texas Instruments', 'Tower Research', 'Twilio', 'Twitter', 'Two Sigma', 
            'Uber', 'Upstox', 'Visa', 'VMware', 'Walmart Labs', 'Wayfair', 
            'Western Digital', 'Wipro', 'Yahoo', 'Zoho', 'Zomato', 'Zoom'
        ],
        default: [],
        index: true
    },

    package: {
        type: String,
        trim: true,
        default: null
    },

    stage: {
        type: Number,
        min: 1,
        max: 22,
        required: true,
        index: true
    },

    points: {
        type: Number,
        enum: [10, 20, 30, 40],
        default: 10
    },

    // Battle Arena & Matchmaking Controls
    isBattleReady: {
        type: Boolean,
        default: true,
        index: true
    },


    minTimeToSolve: {
        type: Number, // Minimum expected time to solve in minutes
        default: 5
    },

    maxTimeToSolve: {
        type: Number, // Maximum allowed/expected time to solve in minutes
        default: 20
    },

    // Allowed programming languages in the code editor for this problem
    allowedLanguages: {
        type: [String],
        default: ['cpp', 'java', 'python']
    },

    // Sandbox Execution Limits
    timeLimit: {
        type: Number, // Execution limit in milliseconds
        default: 1000
    },

    memoryLimit: {
        type: Number, // Execution limit in MB
        default: 256
    },

    // Judge Engine Evaluation Configuration
    judgeConfig: {
        comparator: {
            type: String,
            enum: ['exact', 'token', 'float', 'custom_checker'],
            default: 'exact'
        },
        floatPrecision: {
            type: Number,
            default: 0.000001
        },
        checkerCode: [
            {
                language: { type: String },
                code: { type: String }
            }
        ]
    },

    // Scoring weights for partial credit / tie-breakers in battle
    testCasesWeight: {
        visibleTestWeight: {
            type: Number,
            default: 20,
            min: 0,
            max: 100
        },
        hiddenTestWeight: {
            type: Number,
            default: 80,
            min: 0,
            max: 100
        }
    },

    // Content Life-cycle
    status: {
        type: String,
        enum: ['draft', 'in_review', 'published', 'archived'],
        default: 'draft',
        index: true
    },

    isFeatured: {
        type: Boolean,
        default: false,
        index: true
    },

    // Scalable atomic counters
    likesCount: {
        type: Number,
        default: 0,
        min: 0
    },

    dislikesCount: {
        type: Number,
        default: 0,
        min: 0
    },

    constraints: {
        type: String,
        default: ""
    },

    timeComplexity: {
        standard: {
            type: String,
            enum: [
                "O(1)", "O(log n)", "O(log(log n))", "O(√n)", "O(n√n)", "O(n)", "O(n log n)", "O(n²)", "O(n²logn)", "O(n³)", "O(2ⁿ)", "O(n!)", "Other"
            ],
            default: "O(n)"
        },
        custom: {
            type: String, // Text field for non-standard complexities
            trim: true,
            default: ""
        }
    },

    spaceComplexity: {
        standard: {
            type: String,
            enum: [
                "O(1)", "O(log n)", "O(√n)", "O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)", "O(n!)", "Other"
            ],
            default: "O(n)"
        },
        custom: {
            type: String, // Text field for non-standard complexities
            trim: true,
            default: ""
        }
    },

    acceptance: {
        type: Number,
        default: 0, // Percentage (e.g., 55.0)
        min: 0,
        max: 100
    },

    submissions: {
        type: Number,
        default: 0,
        min: 0
    },

    acceptedSubmissions: {
        type: Number,
        default: 0,
        min: 0
    }, 

    firstAcceptedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        default: null
    },

    why: {
        description: {
            type: String,
            trim: true,
            maxLength: 2000
        }
    },

    hints: [
        {
            type: String,
            trim: true,
            maxLength: 2000
        }
    ],

    interviewRelevance: {
        type: String,
        trim: true,
        maxLength: 2000
    },

    similarProblems: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "problem"
        }
    ],

    visibleTestCases: [
        {
            input: {
                type: String,
                required: true,
                trim: true
            },
            output: {
                type: String,
                required: true,
                trim: true
            },
            explanation: {
                type: String,
                required: true,
                trim: true
            }
        }
    ],

    hiddenTestCases: [
        {
            input: {
                type: String,
                required: true,
                trim: true
            },
            output: {
                type: String,
                required: true,
                trim: true
            }
        }
    ],

    // Optional link for huge test suites (prevents DB overload)
    largeTestCasesUrl: {
        type: String,
        default: null
    },

    startCode: [
        {
            language: {
                type: String,
                required: true
            },
            initialCode: {
                type: String,
                required: true
            }
        }
    ],

    // Wraps the user's function into an executable file for the judge sandbox
    driverCode: [
        {
            language: {
                type: String,
                required: true
            },
            prefixCode: {
                type: String,
                default: "" // Headers, imports, data structures
            },
            suffixCode: {
                type: String,
                default: "" // main(), input parsing, function call, stdout printing
            }
        }
    ],
   
    referenceSolution: [
        {
            language: {
                type: String,
                required: true
            },
            completeCode: {
                type: String,
                required: true
            }
        }
    ],

    problemCreator: {
        type: Schema.Types.ObjectId,
        ref: 'user',
        required: true
    }

}, { timestamps: true });

// --- Performance Compound Indexes ---
// Fast matchmaking pool query by Stage, Difficulty, Status, and Battle-readiness
problemSchema.index({ stage: 1, difficulty: 1, status: 1, isBattleReady: 1 });

// Fast category/tag filter
problemSchema.index({ tags: 1, status: 1 });

// Cascade delete related records when a problem is deleted
problemSchema.post('findOneAndDelete', async function (problemInfo) {
    if (problemInfo) {
        await mongoose.model('submission').deleteMany({ problemId: problemInfo._id });
        if (mongoose.models.userUnlockedProblem) {
            await mongoose.model('userUnlockedProblem').deleteMany({ problemId: problemInfo._id });
        }
    }
});

const Problem = mongoose.model('problem', problemSchema);

module.exports = Problem;