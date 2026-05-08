export const PROFILE_FIELDS = [
  {
    key: 'name',
    label: '姓名',
    type: 'text',
    required: true,
    placeholder: '请输入姓名'
  },
  {
    key: 'studentId',
    label: '学号',
    type: 'text',
    required: true,
    placeholder: '请输入学号'
  },
  {
    key: 'school',
    label: '学校',
    type: 'text',
    required: true,
    placeholder: '请输入学校名称'
  },
  {
    key: 'major',
    label: '专业',
    type: 'text',
    required: true,
    placeholder: '请输入专业'
  },
  {
    key: 'className',
    label: '班级',
    type: 'text',
    required: true,
    placeholder: '请输入班级'
  },
  {
    key: 'isOnlyChild',
    label: '请问您是不是独生子女？',
    type: 'radio',
    required: true,
    options: [
      { label: '是', value: '是' },
      { label: '否', value: '否' }
    ]
  },
  {
    key: 'personalityType',
    label: '请问您觉得自己的性格更倾向于？',
    type: 'radio',
    required: true,
    options: [
      { label: '内向', value: '内向' },
      { label: '外向', value: '外向' },
      { label: '不清楚', value: '不清楚' }
    ]
  },
  {
    key: 'monthlyAllowance',
    label: '请问您平均每月的零花钱有？（单位：元）',
    type: 'text',
    required: true,
    placeholder: '请输入金额'
  },
  {
    key: 'gender',
    label: '请问您的性别是？',
    type: 'radio',
    required: true,
    options: [
      { label: '男', value: '男' },
      { label: '女', value: '女' }
    ]
  }
]

export default PROFILE_FIELDS
