
const mongoose = require('mongoose');

const UserSchema = mongoose.Schema({
firstName:{
  type:String,
  require:[true,'first name is require']
},
lastName:String,
email:{
  type:String,
required:[true,'email is require'],
unique:true
},
password:{
  type:String,
  required:[true,'password is require']
},
userType:{
  type:String,
  enum:['host','guest'],
  default:'guest'
},
favourites:[{
  type:mongoose.Schema.Types.ObjectId,
  ref:'Home'

}]
});
module.exports = mongoose.model("User",UserSchema);