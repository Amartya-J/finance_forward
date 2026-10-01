from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf'),('Display','Georgia.ttf')]:
 pdfmetrics.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f))
P='output/pdf/Finance_Forward_Redesigned.pdf'
c=canvas.Canvas(P,pagesize=(612,792))
c.setTitle('Finance Forward | Project Need and Scope')
ink='#30252C'; pink='#B51B70'; gold='#B39143'; muted='#70636A'; pale='#F8EDF3'; cream='#FFFCF8'
def rect(x,y,w,h,col):
 c.setFillColor(HexColor(col)); c.rect(x,792-y-h,w,h,fill=1,stroke=0)
def line(x,y,x2,col=gold):
 c.setStrokeColor(HexColor(col));c.setLineWidth(.7);c.line(x,792-y,x2,792-y)
def txt(t,x,y,size=10,font='Body',col=ink):
 c.setFillColor(HexColor(col));c.setFont(font,size);c.drawString(x,792-y-size,t)
def para(t,x,y,w=524,size=10.7,leading=15,col=ink,font='Body'):
 s=ParagraphStyle('p',fontName=font,fontSize=size,leading=leading,textColor=HexColor(col))
 p=Paragraph(t,s);_,h=p.wrap(w,700);p.drawOn(c,x,792-y-h);return y+h

def base(num):
 rect(0,0,612,792,cream);rect(0,0,612,8,pink)
 txt('FINANCE FORWARD',44,29,10,'Bold',pink)
 txt('II. INITIATING',455,29,9,'Bold',muted)
 line(44,55,568)
 line(44,743,568)
 txt('Project Finance Forward',44,757,9,'Body',muted)
 txt(str(num),553,753,15,'Bold',pink)

base(4)
txt('A. STATEMENT OF THE PROBLEM',44,76,10,'Bold',pink)
txt('Financial education that',44,101,29,'Display')
txt('fits everyday life.',44,137,29,'Display')
para('Single mothers need practical, accessible support for the financial decisions they make every day.',44,190,510,13,18,muted)
line(44,248,568)
txt('The challenge',44,268,16,'Bold',pink)
para('Managing a household on one income can mean balancing essential bills, childcare, debt, and unexpected expenses with limited time to plan ahead. Financial education is most useful when it connects directly to those decisions and respects the demands of work and caregiving.',44,299,524,11,16)
txt('Why focus on single mothers?',44,384,16,'Bold',pink)
items=[('01','Competing expenses','Housing, childcare, and everyday bills can leave little room for unexpected costs.'),('02','Limited time','Work and caregiving can make fixed schedules and lengthy courses difficult to manage.'),('03','Access to guidance','Clear, relevant information needs to be easy to find and return to when questions arise.')]
y=419
for num,title,body in items:
 txt(num,44,y,18,'Display',pink)
 txt(title,82,y,11.5,'Bold')
 para(body,248,y,320,10.5,14)
 line(82,y+51,568,'#E6D9DF'); y+=68
rect(44,639,524,79,pale)
txt('Our response',60,651,11,'Bold',pink)
para('Bring free financial education, everyday planning tools, and community support together in a format designed around single mothers\' lives.',60,673,489,11,15)
c.showPage()
base(5)
txt('B. PROJECT SCOPE',44,76,10,'Bold',pink)
txt('Practical skills. Lasting support.',44,101,26,'Display')
para('A free education and community initiative for single mothers.',44,145,520,12,17,muted)
txt('Project purpose',44,188,15,'Bold',pink)
para('Finance Forward aims to help single mothers build confidence in budgeting, saving, managing debt, and planning for bills. This year\'s plan pairs free workshops with short lessons, practical tools, and community support that participants can revisit between sessions.',44,217,315,10.5,15)
rect(380,187,188,148,pale)
txt('WHO WE SERVE',394,201,9,'Bold',pink)
para('Single mothers managing household finances.',394,223,160,10.5,14)
txt('PLANNED REACH',394,265,9,'Bold',pink)
para('Austin, Leander, Dallas, Fort Worth, Houston, and San Antonio.',394,285,159,10,14)
line(44,356,568)
txt('Project rationale',44,374,15,'Bold',pink)
para('Learning should lead to a next step participants can use at home. Short lessons and workshops will connect core concepts to everyday tasks: creating a budget, preparing for unexpected expenses, understanding credit, and organizing debt and bills. The planned English and Spanish app will help participants return to resources at their own pace.',44,402,524,10.5,15)
txt('Expected benefits',44,485,15,'Bold',pink)
txt('Intended outcomes for this year',44,509,10,'Body',muted)
benefits=[('Practical money skills','Participants can practice building budgets, setting savings goals, and organizing debts and bills.'),('Ongoing access','Free workshops, short lessons, and reusable resources can support learning beyond a single session.'),('Community support','Peer connections and ambassador support can help participants stay engaged and learn together.')]
for i,(title,body) in enumerate(benefits):
 x=44+i*180
 rect(x,536,164,129,pale)
 rect(x,536,164,3,pink)
 txt(title,x+12,550,11,'Bold',pink)
 para(body,x+12,578,140,10,14)
txt('HOW WE WILL ASSESS PROGRESS',44,686,9,'Bold',pink)
para('Use pre- and post-learning checks, workshop participation, and participant feedback to assess knowledge, confidence, and resource usefulness.',44,705,524,9.5,13)
c.save()
r=PdfReader(P)
assert len(r.pages)==2
print(P)
