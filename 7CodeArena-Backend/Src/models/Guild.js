const mongoose = require('mongoose');

const GuildSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true,
    minlength: 3,
    maxlength: 20 
  },
  emblem: { type: String, default: '🐥' },
  description: { type: String, maxlength: 200 },
  extraInfo: { type: String, maxlength: 200 },
  language: { type: String, default: 'ENGLISH' },
  joinType: { 
    type: String, 
    enum: ['ANYONE CAN JOIN', 'REQUEST TO JOIN', 'INVITE ONLY'], 
    default: 'ANYONE CAN JOIN' 
  },
  minLevel: { type: Number, default: 10 },
  tags: [{ type: String }], // Array of strings (max 5)
  creator: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'user', 
    required: true 
  }, 
  members: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user' }],
        // Move the validation here
        validate: {
            validator: function(val) {
                return val.length <= 49;
            },
            message: 'Arena reached its 7^2 limit (49 members max)!'
        }
    },
  memberCount: { type: Number, default: 1 },
  maxMembers: { type: Number, default: 49 },
}, { timestamps: true });


GuildSchema.pre('save', function() {
    if (this.isModified('members')) {
        this.memberCount = this.members.length;
    }
});

GuildSchema.index({ name: 'text', tags: 'text' });
module.exports = mongoose.model('Guild', GuildSchema);