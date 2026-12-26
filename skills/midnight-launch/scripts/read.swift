import Foundation
import Vision

struct Line: Encodable {
    let text: String
    let confidence: Float
    let box: [Double]
}
var images = [[Line]]()
for path in CommandLine.arguments.dropFirst() {
    let request = VNRecognizeTextRequest()
    request.usesCPUOnly = true
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["en-US"]
    request.usesLanguageCorrection = false
    try VNImageRequestHandler(url: URL(fileURLWithPath: path)).perform([request])
    images.append((request.results ?? []).compactMap { observation in
        guard let best = observation.topCandidates(1).first else {return nil}
        let r = observation.boundingBox
        return Line(text: best.string, confidence: best.confidence, box: [r.minX,1-r.maxY,r.width,r.height])
    })
}
FileHandle.standardOutput.write(try JSONEncoder().encode(images))
