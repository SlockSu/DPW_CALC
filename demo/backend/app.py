
from flask import Flask,request,jsonify,render_template
from wafer_layout import generate_layout
from dpw import count_die

app=Flask(__name__,
template_folder="../templates",
static_folder="../static")

@app.route("/")
def index():
    return render_template("index.html")

@app.post("/api/calculate")
def calculate():

    data=request.json

    layout=generate_layout(data)

    result=count_die(layout)

    return jsonify({
        **result,
        "layout":layout
    })

if __name__=="__main__":
    app.run(debug=True)
