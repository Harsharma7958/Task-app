const express = require('express')
const path = require('path')
const fs = require('fs')
const { title } = require('process')
const { runInNewContext } = require('vm')
const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

app.set('view engine', 'ejs')

function capitalizeFileName(filename) {
    let titleArray = filename.split(" ");
    let capitalizedArray = titleArray.map((word) => {
        if (word.length === 0) {
            return "";
        }
        return word.charAt(0).toUpperCase() + word.slice(1);

    })

    let finalTitle = capitalizedArray.join('');
    return finalTitle;
}

app.get('/', function (req, res) {
    fs.readdir('files', function (err, files) {
        res.render('index', { files: files })
    })
})

app.post('/create', function (req, res) {
    let title = req.body.title
    let description = req.body.description

    let finalTitle = capitalizeFileName(title)

    fs.writeFile(`./files/${finalTitle}.txt`, description, function (err) {
        res.redirect('/')
    })
})

app.get('/file/:fileName', function (req, res) {
    fs.readFile(`./files/${req.params.fileName}`, 'utf8', function (err, data) {
        res.render('show', { fileName: req.params.fileName, data: data })
    })
})

app.get('/edit/:fileName', function (req, res) {
    res.render('edit', { fileName: req.params.fileName });
})

app.post('/changename', function (req, res) {
    let finalTitle = capitalizeFileName(req.body.newname)
    fs.rename(`./files/${req.body.previousname}`, `./files/${finalTitle}.txt`, function (err) {
        if (err) console.error(err)
        else res.redirect('/')
    })
})

app.get('/delete/:fileName', function (req, res) {
    fs.unlink(`./files/${req.params.fileName}`, function (err) {
        res.redirect('/')
    })
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});