const dayjs = require('dayjs')
const LocalizedFormat = require('dayjs/plugin/LocalizedFormat')
dayjs.extend(LocalizedFormat)


 function now(){
  const toDay = dayjs()
   return { 
    toDay : toDay.format('dddd'),
    localizedDate : toDay.format('L')
   }
}


module.exports = now
