import React, {useEffect, useState} from "react";

async function generateChart(question: String, answers: String[], values: number[]): Promise<string> {
    const chartConfig = {
        type: 'bar',
        data: {
            datasets: [{
                label: answers[0],
                data: [values[0]]
            },{
                label: answers[1],
                data: [values[1]],
            },{
                label: answers[2],
                data: [values[2]],
            },{
                label: answers[3],
                data: [values[3]],
            }
            ]
        },
        options: {
            title: {
                display: true,
                text: question,
            }
        }
    };

    return `https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify(chartConfig))}`;
}

type QuestionProps = {
    question: String;
    answers: String[];
    values: number[];
}

const Statistics = ({question, answers, values}: QuestionProps) => {
    const [chartImage, setChartImage] = useState<string | null>(null);
    const [questionTypeByNumber, setQuestionTypeByNumber] = useState<number | null>(null);

    useEffect(() => {
        if (questionTypeByNumber?.valueOf() === 4) {
            generateChart(question, answers, values).then(imageUrl => {
                setChartImage(imageUrl);
            });
        }
    }, [question, answers, values]);

    useEffect(() => {
        setQuestionTypeByNumber(answers.length);
        console.log(questionTypeByNumber?.valueOf())
    }, [question]);

    return (
        <div className="question-statistics">
            {chartImage ? <img src={chartImage} alt="Generated Chart" /> : <p>Loading chart...</p>}
        </div>
    );
}

export default Statistics;