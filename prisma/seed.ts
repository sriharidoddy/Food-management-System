import { PrismaClient, Role, MealType } from '@prisma/client';
const db = new PrismaClient();
const today = new Date(); today.setHours(0,0,0,0);
async function main(){
 await db.foodRescue.deleteMany(); await db.foodWasteReport.deleteMany(); await db.foodPreparation.deleteMany(); await db.mealAttendance.deleteMany(); await db.menu.deleteMany(); await db.notification.deleteMany(); await db.reward.deleteMany(); await db.foodFeedback.deleteMany(); await db.student.deleteMany(); await db.messStaff.deleteMany(); await db.user.deleteMany(); await db.block.deleteMany(); await db.hostel.deleteMany();
 const hostel=await db.hostel.create({data:{name:'Green Valley Hostel'}}); const blocks=[]; for(const n of ['Block A','Block B','Block C','Block D']) blocks.push(await db.block.create({data:{name:n,hostelId:hostel.id}}));
 const admin=await db.user.create({data:{name:'Hostel Admin',email:'admin@foodsave.local',role:Role.ADMIN}}); const staff=await db.user.create({data:{name:'Mess Staff',email:'staff@foodsave.local',role:Role.MESS_STAFF}}); await db.messStaff.create({data:{userId:staff.id}});
 for(let i=1;i<=20;i++){const u=await db.user.create({data:{name:`Student ${i}`,email:`student${i}@foodsave.local`,role:Role.STUDENT}}); await db.student.create({data:{userId:u.id,studentId:`FS${String(i).padStart(3,'0')}`,blockId:blocks[i%4].id,points:120+i*10});}
 const menus=[['BREAKFAST','Idli + Sambar + Chutney','07:30','09:00'],['LUNCH','Rice + Dal + Vegetable Curry + Curd','12:30','14:30'],['SNACKS','Fruit + Tea','16:30','17:30'],['DINNER','Rice + Dal + Paneer Curry + Curd','19:30','21:30']];
 for(const [mt,items,start,end] of menus) await db.menu.create({data:{date:today,mealType:mt as MealType,items,servingStart:start,servingEnd:end}});
 const mealStats=[['BREAKFAST',330,350,290,45,15],['LUNCH',382,395,365,20,10],['SNACKS',240,250,225,18,7],['DINNER',356,370,342,21,7]];
 for(const [mt,expected,prepared,served,left,waste] of mealStats) await db.foodPreparation.create({data:{date:today,mealType:mt as MealType,expectedStudents:+expected,preparedKg:+prepared,servedKg:+served,leftoverKg:+left,wastedKg:+waste}});
 for(let d=1;d<=30;d++){const dt=new Date(today);dt.setDate(today.getDate()-d); await db.foodPreparation.create({data:{date:dt,mealType:MealType.LUNCH,expectedStudents:380+(d%7)*4,preparedKg:390+(d%5)*3,servedKg:350+(d%9)*3,leftoverKg:20+(d%6),wastedKg:5+(d%5)}});}
 const first=await db.user.findFirst({where:{role:Role.STUDENT}}); if(first){await db.notification.create({data:{userId:first.id,title:'Lunch reminder',message:'Lunch attendance is currently 382/500. Update your preference before 10:30 AM.',category:'MEALS',priority:'HIGH'}});}
 await db.setting.createMany({data:[{key:'cancellationDeadlineLunch',value:'10:30'},{key:'safetyMarginPercent',value:'5'},{key:'leaderboardEnabled',value:'true'},{key:'foodCostPerKg',value:'65'}]});
 console.log('Seeded FoodSave Hostel demo data.');
}
main().finally(()=>db.$disconnect());
