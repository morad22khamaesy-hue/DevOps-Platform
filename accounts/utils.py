from reportlab.lib.pagesizes import landscape, A4
from reportlab.pdfgen import canvas
from io import BytesIO
from datetime import date

def generate_certificate_pdf(user, score, total):
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=landscape(A4))
    width, height = landscape(A4)

    p.setFont("Helvetica-Bold", 24)
    p.drawCentredString(width / 2, height - 100, "Certificate of Completion")

    p.setFont("Helvetica", 18)
    full_name = f"{user.first_name} {user.last_name}"
    p.drawCentredString(width / 2, height - 160, f"Awarded to: {full_name}")

    today = date.today().strftime("%B %d, %Y")
    p.setFont("Helvetica", 14)
    p.drawCentredString(width / 2, height - 210, f"Date of Completion: {today}")

    p.drawCentredString(width / 2, height - 250, "For successfully completing the Final Exam.")

    p.setFont("Helvetica-Bold", 16)
    p.drawCentredString(width / 2, height - 290, f"Score: {score} / {total}")

    p.showPage()
    p.save()
    buffer.seek(0)
    return buffer
